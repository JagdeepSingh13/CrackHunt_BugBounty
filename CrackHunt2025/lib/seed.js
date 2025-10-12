import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@crackhunt.com' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@crackhunt.com',
      password: adminPassword,
      name: 'Admin',
      role: 'admin',
      visible: true,
      currentLevel: 1,
      totalScore: 0
    }
  });

  console.log('✅ Admin user created:', admin.username);

  // Create sample levels
  const levels = [
    {
      name: 'Treasure Map Puzzle',
      levelNumber: 1,
      description: 'Find the hidden treasure by solving the map puzzle',
      difficulty: 'easy',
      gameType: 'puzzle',
      isLocked: false
    },
    {
      name: 'Pirate Code Quiz',
      levelNumber: 2,
      description: 'Test your knowledge of pirate codes and traditions',
      difficulty: 'medium',
      gameType: 'quiz',
      isLocked: true
    },
    {
      name: 'Ship Navigation Challenge',
      levelNumber: 3,
      description: 'Navigate through treacherous waters to reach the island',
      difficulty: 'medium',
      gameType: 'reaction',
      isLocked: true
    },
    {
      name: 'Cannon Ball Math',
      levelNumber: 4,
      description: 'Calculate the perfect trajectory for your cannon shots',
      difficulty: 'hard',
      gameType: 'puzzle',
      isLocked: true
    },
    {
      name: 'Crew Management',
      levelNumber: 5,
      description: 'Manage your pirate crew efficiently to maximize treasure',
      difficulty: 'hard',
      gameType: 'strategy',
      isLocked: true
    },
    {
      name: 'Final Treasure Hunt',
      levelNumber: 6,
      description: 'The ultimate challenge - find the legendary treasure!',
      difficulty: 'expert',
      gameType: 'puzzle',
      isLocked: true
    }
  ];

  for (const levelData of levels) {
    const level = await prisma.level.upsert({
      where: { levelNumber: levelData.levelNumber },
      update: {},
      create: levelData
    });
    console.log(`✅ Level ${level.levelNumber} created: ${level.name}`);
  }

  // Create sample players
  const samplePlayers = [
    {
      username: 'captain_blackbeard',
      email: 'blackbeard@pirate.com',
      name: 'Captain Blackbeard',
      password: await bcrypt.hash('pirate123', 12),
      role: 'player',
      visible: true,
      currentLevel: 3,
      totalScore: 2500
    },
    {
      username: 'red_beard',
      email: 'redbeard@pirate.com',
      name: 'Red Beard',
      password: await bcrypt.hash('pirate123', 12),
      role: 'player',
      visible: true,
      currentLevel: 2,
      totalScore: 1800
    },
    {
      username: 'silver_tongue',
      email: 'silver@pirate.com',
      name: 'Silver Tongue',
      password: await bcrypt.hash('pirate123', 12),
      role: 'player',
      visible: true,
      currentLevel: 4,
      totalScore: 3200
    },
    {
      username: 'hidden_pirate',
      email: 'hidden@pirate.com',
      name: 'Hidden Pirate',
      password: await bcrypt.hash('pirate123', 12),
      role: 'player',
      visible: false, // Hidden from leaderboard
      currentLevel: 2,
      totalScore: 1500
    }
  ];

  for (const playerData of samplePlayers) {
    const player = await prisma.user.upsert({
      where: { email: playerData.email },
      update: {},
      create: playerData
    });
    console.log(`✅ Player created: ${player.username}`);
  }

  // Create sample progress for players
  const allLevels = await prisma.level.findMany();
  const allPlayers = await prisma.user.findMany({
    where: { role: 'player' }
  });

  for (const player of allPlayers) {
    for (let i = 0; i < player.currentLevel - 1; i++) {
      const level = allLevels[i];
      if (level) {
        const completionTime = Math.floor(Math.random() * 300) + 60; // 1-5 minutes
        const score = (level.levelNumber * 1000) - completionTime;
        
        await prisma.userLevelProgress.upsert({
          where: {
            userId_levelId: {
              userId: player.id,
              levelId: level.id
            }
          },
          update: {},
          create: {
            userId: player.id,
            levelId: level.id,
            completedTime: score,
            isCompleted: true,
            attempts: Math.floor(Math.random() * 3) + 1,
            bestTime: completionTime
          }
        });
      }
    }
  }

  console.log('✅ Sample progress created for players');

  console.log('🎉 Database seeding completed successfully!');
  console.log('\n📋 Sample Accounts:');
  console.log('Admin: admin@crackhunt.com / admin123');
  console.log('Player: blackbeard@pirate.com / pirate123');
  console.log('Player: redbeard@pirate.com / pirate123');
  console.log('Player: silver@pirate.com / pirate123');
  console.log('Hidden: hidden@pirate.com / pirate123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });