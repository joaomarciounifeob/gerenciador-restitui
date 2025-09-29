import bcrypt from 'bcryptjs';
import { db } from '../config/database.js';
import { users, members } from '../models/index.js';
import { sampleUsers, sampleMembers } from '../utils/seedData.js';
import { eq, count } from 'drizzle-orm';

async function clearDatabase() {
  console.log('🗑️  Limpando banco de dados...');

  try {
    await db.delete(members);
    await db.delete(users);
    console.log('✅ Banco de dados limpo com sucesso');
  } catch (error) {
    console.error('❌ Erro ao limpar banco:', error.message);
    throw error;
  }
}

async function seedUsers() {
  console.log('👥 Criando usuários...');

  for (const userData of sampleUsers) {
    try {
      // Verificar se o usuário já existe
      const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.email, userData.email))
        .limit(1);

      if (existingUser.length > 0) {
        console.log(`⚠️  Usuário ${userData.email} já existe, pulando...`);
        continue;
      }

      // Hash da senha
      const hashedPassword = await bcrypt.hash(userData.password, 12);

      // Criar usuário
      const newUser = await db.insert(users).values({
        email: userData.email,
        password: hashedPassword,
        name: userData.name,
        role: userData.role
      }).returning();

      console.log(`✅ Usuário criado: ${userData.name} (${userData.email}) - ${userData.role}`);
    } catch (error) {
      console.error(`❌ Erro ao criar usuário ${userData.email}:`, error.message);
    }
  }
}

async function seedMembers() {
  console.log('🏃‍♂️ Criando membros...');

  for (const memberData of sampleMembers) {
    try {
      const newMember = await db.insert(members).values(memberData).returning();
      console.log(`✅ Membro criado: ${memberData.name} (${memberData.age} anos, ${memberData.gender})`);
    } catch (error) {
      console.error(`❌ Erro ao criar membro ${memberData.name}:`, error.message);
    }
  }
}

async function showStats() {
  console.log('\n📊 Estatísticas do banco de dados:');

  try {
    // Contar usuários
    const usersCount = await db.select({ count: count() }).from(users);
    console.log(`👥 Total de usuários: ${usersCount[0].count}`);

    // Contar usuários por role
    const adminCount = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.role, 'admin'));

    const userCount = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.role, 'user'));

    console.log(`   - Admins: ${adminCount[0].count}`);
    console.log(`   - Users: ${userCount[0].count}`);

    // Contar membros
    const membersCount = await db.select({ count: count() }).from(members);
    console.log(`🏃‍♂️ Total de membros: ${membersCount[0].count}`);

    // Contar membros por gênero
    const masculinoCount = await db
      .select({ count: count() })
      .from(members)
      .where(eq(members.gender, 'masculino'));

    const femininoCount = await db
      .select({ count: count() })
      .from(members)
      .where(eq(members.gender, 'feminino'));

    console.log(`   - Masculino: ${masculinoCount[0].count}`);
    console.log(`   - Feminino: ${femininoCount[0].count}`);

  } catch (error) {
    console.error('❌ Erro ao buscar estatísticas:', error.message);
  }
}

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...\n');

  try {
    const isReset = process.argv.includes('--reset');

    if (isReset) {
      await clearDatabase();
      console.log('');
    }

    await seedUsers();
    console.log('');

    await seedMembers();
    console.log('');

    await showStats();

    console.log('\n🎉 Seed concluído com sucesso!');
    console.log('\n📝 Dados de login criados:');
    console.log('   Admin: admin@igreja.com / admin123');
    console.log('   User1: user1@igreja.com / user123');
    console.log('   User2: user2@igreja.com / user123');

  } catch (error) {
    console.error('\n❌ Erro durante o seed:', error.message);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

// Executar main function
main();