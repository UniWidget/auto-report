import { Command } from 'commander';
import { parse, format } from 'date-fns';
import fs from 'fs/promises';
import { fetchWidgetTotals } from './lib/api.js';
import { findSnapshotByDate, saveSnapshot } from './lib/storage.js';
import { generateReport } from './lib/report.js';
import { calculateIncreases } from './lib/utils.js';

const program = new Command();

program
  .name('auto-report')
  .description('CoCo编辑器控件使用报告自动生成工具')
  .requiredOption('--start <date>', '开始日期 (格式: YYYY/MM/DD)', (value) => {
    // 验证日期格式
    try {
      const date = parse(value, 'yyyy/MM/dd', new Date());
      if (isNaN(date.getTime())) {
        throw new Error('无效的日期格式');
      }
      return format(date, 'yyyy-MM-dd');
    } catch (error) {
      throw new Error(`无效的开始日期格式: ${value}，请使用 YYYY/MM/DD 格式`);
    }
  })
  .requiredOption('--end <date>', '结束日期 (格式: YYYY/MM/DD)', (value) => {
    // 验证日期格式
    try {
      const date = parse(value, 'yyyy/MM/dd', new Date());
      if (isNaN(date.getTime())) {
        throw new Error('无效的日期格式');
      }
      return format(date, 'yyyy-MM-dd');
    } catch (error) {
      throw new Error(`无效的结束日期格式: ${value}，请使用 YYYY/MM/DD 格式`);
    }
  })
  .parse(process.argv);

const options = program.opts();

async function main() {
  try {
    const { start, end } = options;
    
    console.log(`正在获取控件数据...`);
    
    // 获取当前数据快照
    const currentData = await fetchWidgetTotals();
    console.log(`成功获取 ${Object.keys(currentData).length} 个控件的数据`);
    
    // 查找历史快照（开始日期）
    console.log(`正在查找历史快照 (${start})...`);
    const historicalSnapshot = await findSnapshotByDate(start);
    
    if (!historicalSnapshot) {
      console.warn(`警告: 未找到 ${start} 的历史快照，将使用当前数据作为基准`);
      console.log(`提示: 首次运行时会自动保存当前快照`);
    }
    
    const historicalData = historicalSnapshot ? historicalSnapshot.data : currentData;
    
    // 计算新增量
    console.log(`正在计算新增量...`);
    const increases = calculateIncreases(currentData, historicalData);
    
    // 生成报告
    console.log(`正在生成报告...`);
    const report = generateReport(start, end, increases);
    
    // 保存当前快照（结束日期）
    console.log(`正在保存当前快照 (${end})...`);
    await saveSnapshot(end, currentData);
    
    // 保存报告到文件
    const reportFileName = `report-${end}.txt`;
    await fs.writeFile(reportFileName, report, 'utf-8');
    
    console.log(`\n报告已生成: ${reportFileName}`);
    console.log(`\n${report}`);
    
  } catch (error) {
    console.error(`错误: ${error.message}`);
    process.exit(1);
  }
}

main();

