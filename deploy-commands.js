require('dotenv').config();
const { REST, Routes, SlashCommandBuilder } = require('discord.js');

const TOKEN     = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.DISCORD_CLIENT_ID;

if (!TOKEN || !CLIENT_ID) {
  console.error('❌ 缺少 DISCORD_TOKEN 或 DISCORD_CLIENT_ID，请检查 .env 文件');
  process.exit(1);
}

const commands = [
  new SlashCommandBuilder()
    .setName('awakening')
    .setDescription('素体觉醒——让素体寻找并成为你心中的那个角色')
    .toJSON()
];

const rest = new REST({ version: '10' }).setToken(TOKEN);

(async () => {
  try {
    console.log('正在获取已有命令...');
    const existing = await rest.get(Routes.applicationCommands(CLIENT_ID));
    console.log(`  已有 ${existing.length} 个命令：${existing.map(c => '/' + c.name).join(', ') || '（无）'}`);

    // 用新定义替换同名命令，其余保留
    const merged = existing.filter(c => !commands.some(nc => nc.name === c.name));
    merged.push(...commands);

    await rest.put(Routes.applicationCommands(CLIENT_ID), { body: merged });
    console.log(`✓ 注册完成，共 ${merged.length} 个命令：${merged.map(c => '/' + c.name).join(', ')}`);
  } catch (err) {
    console.error('命令注册失败:', err);
  }
})();
