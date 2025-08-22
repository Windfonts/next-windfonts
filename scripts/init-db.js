const { Client } = require('pg');

// 从环境变量读取数据库配置
require('dotenv').config({ path: '.env.development' });

const dbConfig = {
  host: process.env.DATA_BASE_HOST,
  port: process.env.DATA_BASE_PORT,
  user: process.env.DATA_BASE_USER,
  password: process.env.DATA_BASE_PASSWORD,
  database: process.env.DATA_BASE_NAME,
};

async function initDatabase() {
  const client = new Client(dbConfig);
  
  try {
    await client.connect();
    console.log('✅ 数据库连接成功');
    
    // 创建用户专属schema
    const schemaName = 'schema_' + process.env.DATA_BASE_USER;
    
    console.log(`🔧 创建schema: ${schemaName}`);
    await client.query(`CREATE SCHEMA IF NOT EXISTS "${schemaName}";`);
    
    // 创建wf_table_fonts表
    console.log('🔧 创建wf_table_fonts表');
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS "${schemaName}"."wf_table_fonts" (
        "id" uuid PRIMARY KEY NOT NULL,
        "name" varchar(255),
        "font_family" varchar(255) NOT NULL,
        "font_subfamily" varchar(255)[] NOT NULL,
        "version" varchar(255) NOT NULL,
        "copyright" text,
        "description" text,
        "designer" text,
        "license" text,
        "category" varchar(255),
        "tags" varchar(255) DEFAULT '其他',
        "languages" varchar(255) DEFAULT '简体中文',
        "created_at" timestamp with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL
      );
    `;
    
    await client.query(createTableSQL);
    
    // 创建索引
    console.log('🔧 创建索引');
    const indexes = [
      `CREATE INDEX IF NOT EXISTS "wf_table_fonts_name" ON "${schemaName}"."wf_table_fonts" ("name");`,
      `CREATE INDEX IF NOT EXISTS "wf_table_fonts_category" ON "${schemaName}"."wf_table_fonts" ("category");`,
      `CREATE INDEX IF NOT EXISTS "wf_table_fonts_tags" ON "${schemaName}"."wf_table_fonts" ("tags");`,
      `CREATE INDEX IF NOT EXISTS "wf_table_fonts_languages" ON "${schemaName}"."wf_table_fonts" ("languages");`
    ];
    
    for (const indexSQL of indexes) {
      await client.query(indexSQL);
    }
    
    console.log('✅ 数据库初始化完成');
    
    // 检查表是否创建成功
    const result = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = '${schemaName}' AND table_name = 'wf_table_fonts';
    `);
    
    if (result.rows.length > 0) {
      console.log('✅ wf_table_fonts表创建成功');
    } else {
      console.log('❌ wf_table_fonts表创建失败');
    }
    
  } catch (error) {
    console.error('❌ 数据库初始化失败:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

// 运行初始化
initDatabase();