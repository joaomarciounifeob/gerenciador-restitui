import { db } from '../config/database.js';
import { members } from '../models/members.js';
import { count, sql } from 'drizzle-orm';

export const getDashboardStats = async (req, res) => {
  try {
    // Total de membros
    const totalMembersResult = await db.select({ count: count() }).from(members);
    const totalMembers = totalMembersResult[0].count;

    // Membros por gênero com percentual
    const genderStatsResult = await db
      .select({
        gender: members.gender,
        count: count()
      })
      .from(members)
      .groupBy(members.gender);

    const genderStats = {
      masculino: { count: 0, percentage: 0 },
      feminino: { count: 0, percentage: 0 }
    };

    genderStatsResult.forEach(stat => {
      const percentage = totalMembers > 0 ? ((stat.count / totalMembers) * 100).toFixed(1) : 0;
      genderStats[stat.gender] = {
        count: stat.count,
        percentage: parseFloat(percentage)
      };
    });

    // Estatísticas de idade detalhadas
    const ageStatsResult = await db
      .select({
        avgAge: sql`AVG(${members.age})::numeric(10,1)`,
        minAge: sql`MIN(${members.age})`,
        maxAge: sql`MAX(${members.age})`,
        medianAge: sql`PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY ${members.age})::numeric(10,1)`
      })
      .from(members);

    const ageStats = {
      average: parseFloat(ageStatsResult[0].avgAge) || 0,
      median: parseFloat(ageStatsResult[0].medianAge) || 0,
      minimum: ageStatsResult[0].minAge || 0,
      maximum: ageStatsResult[0].maxAge || 0
    };

    // Membros cadastrados em diferentes períodos
    const memberGrowthResult = await db
      .select({
        period: sql`
          CASE
            WHEN ${members.createdAt} >= NOW() - INTERVAL '7 days' THEN 'last_7_days'
            WHEN ${members.createdAt} >= NOW() - INTERVAL '30 days' THEN 'last_30_days'
            WHEN ${members.createdAt} >= NOW() - INTERVAL '90 days' THEN 'last_90_days'
            WHEN ${members.createdAt} >= NOW() - INTERVAL '1 year' THEN 'last_year'
            ELSE 'older'
          END
        `,
        count: count()
      })
      .from(members)
      .groupBy(sql`
        CASE
          WHEN ${members.createdAt} >= NOW() - INTERVAL '7 days' THEN 'last_7_days'
          WHEN ${members.createdAt} >= NOW() - INTERVAL '30 days' THEN 'last_30_days'
          WHEN ${members.createdAt} >= NOW() - INTERVAL '90 days' THEN 'last_90_days'
          WHEN ${members.createdAt} >= NOW() - INTERVAL '1 year' THEN 'last_year'
          ELSE 'older'
        END
      `);

    const memberGrowth = {
      last7Days: 0,
      last30Days: 0,
      last90Days: 0,
      lastYear: 0,
      older: 0
    };

    memberGrowthResult.forEach(period => {
      switch (period.period) {
        case 'last_7_days':
          memberGrowth.last7Days = period.count;
          break;
        case 'last_30_days':
          memberGrowth.last30Days = period.count;
          break;
        case 'last_90_days':
          memberGrowth.last90Days = period.count;
          break;
        case 'last_year':
          memberGrowth.lastYear = period.count;
          break;
        case 'older':
          memberGrowth.older = period.count;
          break;
      }
    });

    // Distribuição por faixa etária simples
    const allMembersResult = await db.select({
      age: members.age
    }).from(members);

    const ageDistribution = {
      'Crianças (0-12)': 0,
      'Adolescentes (13-17)': 0,
      'Jovens (18-25)': 0,
      'Jovens Adultos (26-35)': 0,
      'Adultos (36-50)': 0,
      'Adultos Maduros (51-65)': 0,
      'Idosos (65+)': 0
    };

    allMembersResult.forEach(member => {
      const age = member.age;
      if (age < 13) {
        ageDistribution['Crianças (0-12)']++;
      } else if (age >= 13 && age <= 17) {
        ageDistribution['Adolescentes (13-17)']++;
      } else if (age >= 18 && age <= 25) {
        ageDistribution['Jovens (18-25)']++;
      } else if (age >= 26 && age <= 35) {
        ageDistribution['Jovens Adultos (26-35)']++;
      } else if (age >= 36 && age <= 50) {
        ageDistribution['Adultos (36-50)']++;
      } else if (age >= 51 && age <= 65) {
        ageDistribution['Adultos Maduros (51-65)']++;
      } else {
        ageDistribution['Idosos (65+)']++;
      }
    });

    const ageDistributionArray = Object.entries(ageDistribution).map(([ageGroup, count]) => ({
      ageGroup,
      count,
      percentage: totalMembers > 0 ? parseFloat(((count / totalMembers) * 100).toFixed(1)) : 0
    }));

    res.json({
      summary: {
        totalMembers,
        lastUpdated: new Date().toISOString()
      },
      demographics: {
        gender: genderStats,
        age: {
          statistics: ageStats,
          distribution: ageDistributionArray
        }
      },
      growth: memberGrowth
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};