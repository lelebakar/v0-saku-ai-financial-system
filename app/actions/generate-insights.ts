'use server';

import { generateText, Output } from 'ai';
import { z } from 'zod';
import { createClient } from '@/lib/supabase-server';
import {
  getFinancialSummary,
  getTransactions,
  createInsight,
} from '@/lib/db';
import { Insight, InsightType } from '@/lib/types';
import { getMonthRange } from '@/lib/format';

const insightSchema = z.object({
  type: z.enum([
    'margin_pressure',
    'cost_increase',
    'cashflow_risk',
    'revenue_trend',
    'general',
  ]) as z.ZodType<InsightType>,
  title: z.string(),
  description: z.string(),
  severity: z.enum(['info', 'warning', 'critical']),
  recommendation: z.string(),
  data: z.record(z.any()).optional(),
});

type InsightOutput = z.infer<typeof insightSchema>;

export async function generateBusinessInsights(
  userId: string
): Promise<Insight[]> {
  try {
    const supabase = await createClient();

    // Verify user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || user.id !== userId) {
      throw new Error('Unauthorized');
    }

    // Get financial data
    const { start, end } = getMonthRange();
    const summary = await getFinancialSummary(userId, start, end);
    const { data: transactions } = await getTransactions(userId, start, end, 100);

    // Prepare data for AI analysis
    const analysisData = {
      monthSummary: {
        totalIncome: summary.totalIncome,
        totalExpense: summary.totalExpense,
        netProfit: summary.netProfit,
        marginPercentage: summary.marginPercentage,
        transactionCount: summary.transactionCount,
        avgTransaction: summary.avgTransactionValue,
      },
      transactions: transactions.map((t) => ({
        date: t.date,
        type: t.type,
        amount: t.amount,
        description: t.description,
      })),
    };

    // Generate insights using AI
    const prompt = `
Analyze this small business financial data and generate 2-3 key insights in Indonesian language.

Financial Summary:
- Total Income: Rp ${summary.totalIncome.toLocaleString('id-ID')}
- Total Expense: Rp ${summary.totalExpense.toLocaleString('id-ID')}
- Net Profit: Rp ${summary.netProfit.toLocaleString('id-ID')}
- Profit Margin: ${summary.marginPercentage}%
- Total Transactions: ${summary.transactionCount}

Recent Transactions:
${transactions
  .slice(0, 10)
  .map(
    (t) =>
      `- ${t.date}: ${t.type === 'income' ? '+' : '-'}Rp ${t.amount.toLocaleString('id-ID')} (${t.description || 'No description'})`
  )
  .join('\n')}

Generate EXACTLY 2-3 insightful, actionable recommendations for the business owner. Focus on:
1. Profitability and margin trends
2. Cash flow patterns
3. Spending patterns and optimization opportunities
4. Revenue opportunities

Return insights as a JSON array with the exact structure specified.
`;

    const { text } = await generateText({
      model: 'openai/gpt-4o-mini',
      output: Output.object({
        schema: z.array(insightSchema),
      }),
      prompt,
      temperature: 0.7,
    });

    // Parse insights
    const parsedInsights = JSON.parse(text) as InsightOutput[];

    // Save insights to database
    const savedInsights: Insight[] = [];

    for (const insight of parsedInsights) {
      const saved = await createInsight(userId, {
        insight_type: insight.type,
        title: insight.title,
        description: insight.description,
        severity: insight.severity,
        recommendation: insight.recommendation,
        data: insight.data,
      });
      savedInsights.push(saved);
    }

    return savedInsights;
  } catch (error) {
    console.error('[AI Insights] Error generating insights:', error);
    throw error;
  }
}

// Generate single insight type
export async function generateMarginAnalysis(
  userId: string
): Promise<Insight | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || user.id !== userId) {
      throw new Error('Unauthorized');
    }

    const { start, end } = getMonthRange();
    const summary = await getFinancialSummary(userId, start, end);
    const { data: transactions } = await getTransactions(userId, start, end, 50);

    const prompt = `
Analyze the margin for this small business and provide a detailed insight about profit margin health.

Data:
- Total Income: Rp ${summary.totalIncome.toLocaleString('id-ID')}
- Total Expense: Rp ${summary.totalExpense.toLocaleString('id-ID')}
- Current Margin: ${summary.marginPercentage}%

Generate a single insight about margin health with actionable recommendations.
`;

    const { text } = await generateText({
      model: 'openai/gpt-4o-mini',
      output: Output.object({
        schema: insightSchema,
      }),
      prompt,
    });

    const insight = JSON.parse(text) as InsightOutput;

    return await createInsight(userId, {
      insight_type: 'margin_pressure',
      title: insight.title,
      description: insight.description,
      severity: insight.severity,
      recommendation: insight.recommendation,
      data: insight.data,
    });
  } catch (error) {
    console.error('[AI Insights] Error generating margin analysis:', error);
    return null;
  }
}

// Generate cashflow analysis
export async function generateCashflowAnalysis(
  userId: string
): Promise<Insight | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || user.id !== userId) {
      throw new Error('Unauthorized');
    }

    const { start, end } = getMonthRange();
    const summary = await getFinancialSummary(userId, start, end);
    const { data: transactions } = await getTransactions(userId, start, end, 50);

    // Analyze daily patterns
    const dailyData: { [key: string]: { income: number; expense: number } } = {};
    transactions.forEach((t) => {
      if (!dailyData[t.date]) {
        dailyData[t.date] = { income: 0, expense: 0 };
      }
      if (t.type === 'income') {
        dailyData[t.date].income += t.amount;
      } else {
        dailyData[t.date].expense += t.amount;
      }
    });

    const prompt = `
Analyze the cash flow patterns for this small business and identify potential cash flow risks.

Monthly Summary:
- Income: Rp ${summary.totalIncome.toLocaleString('id-ID')}
- Expense: Rp ${summary.totalExpense.toLocaleString('id-ID')}

Daily patterns show:
${Object.entries(dailyData)
  .slice(-7)
  .map(
    ([date, data]) =>
      `${date}: Income Rp ${data.income.toLocaleString('id-ID')}, Expense Rp ${data.expense.toLocaleString('id-ID')}`
  )
  .join('\n')}

Generate insight about cash flow health and potential risks.
`;

    const { text } = await generateText({
      model: 'openai/gpt-4o-mini',
      output: Output.object({
        schema: insightSchema,
      }),
      prompt,
    });

    const insight = JSON.parse(text) as InsightOutput;

    return await createInsight(userId, {
      insight_type: 'cashflow_risk',
      title: insight.title,
      description: insight.description,
      severity: insight.severity,
      recommendation: insight.recommendation,
      data: insight.data,
    });
  } catch (error) {
    console.error('[AI Insights] Error generating cashflow analysis:', error);
    return null;
  }
}
