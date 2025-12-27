import { formatNumber, getTopWidgets, calculateTotalIncrease, isBuiltinWidget } from './utils.js';
import { format, parse } from 'date-fns';
import { readFileSync } from 'fs';

// 从 data/widgets.json 读取商城控件的显示名映射
const widgetsData = JSON.parse(readFileSync(new URL('../data/widgets.json', import.meta.url), 'utf8'));
function getWidgetDisplayName(widgetCode) {
  const found = widgetsData.find(w => w.widget_code === widgetCode);
  return found ? `${found.widget_name} (${widgetCode})` : widgetCode;
}

/**
 * 格式化日期范围显示
 * @param {string} startDate - 开始日期 (YYYY-MM-DD)
 * @param {string} endDate - 结束日期 (YYYY-MM-DD)
 * @returns {string} 格式化后的日期范围字符串
 */
function formatDateRange(startDate, endDate) {
  const start = parse(startDate, 'yyyy-MM-dd', new Date());
  const end = parse(endDate, 'yyyy-MM-dd', new Date());
  
  return `${format(start, 'yyyy/MM/dd')}~${format(end, 'yyyy/MM/dd')}`;
}

/**
 * 计算日期范围内的天数
 * @param {string} startDate - 开始日期 (YYYY-MM-DD)
 * @param {string} endDate - 结束日期 (YYYY-MM-DD)
 * @returns {number} 天数
 */
function calculateDays(startDate, endDate) {
  const start = parse(startDate, 'yyyy-MM-dd', new Date());
  const end = parse(endDate, 'yyyy-MM-dd', new Date());
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 包含结束日期
  return diffDays;
}

/**
 * 生成 TOP10 列表文本
 * @param {Array} topWidgets - TOP 控件数组
 * @param {Function} nameResolver - 可选的控件名解析函数，接收 widgetCode 返回显示字符串
 * @returns {string} 格式化的列表文本
 */
function formatTopList(topWidgets, nameResolver = (w) => w) {
  return topWidgets.map((item, index) => {
    const { widget, increase, current, previous } = item;
    const display = nameResolver(widget);
    return `${index + 1}. ${display}: +${formatNumber(increase)} (${formatNumber(previous)} → ${formatNumber(current)})`;
  }).join('\n');
}

/**
 * 生成报告文本
 * @param {string} startDate - 开始日期 (YYYY-MM-DD)
 * @param {string} endDate - 结束日期 (YYYY-MM-DD)
 * @param {Object} increases - 新增量数据
 * @returns {string} 报告文本
 */
export function generateReport(startDate, endDate, increases) {
  const dateRange = formatDateRange(startDate, endDate);
  const days = calculateDays(startDate, endDate);
  const totalIncrease = calculateTotalIncrease(increases);
  const avgDaily = Math.round(totalIncrease / days);
  
  // 获取所有控件的 TOP10
  const top10All = getTopWidgets(increases, 10);
  
  // 获取商城控件的 TOP10（排除内置控件）
  const top10Marketplace = getTopWidgets(increases, 10, (item) => {
    return !isBuiltinWidget(item.widget);
  });
  
  const report = `${dateRange} CoCo编辑器控件使用周结
数据来源：编程猫创作工具数据中心 / UniWidget · Cocotais

【总情况】
控件导入次数 新增 ${formatNumber(totalIncrease)} 次（平均 ${formatNumber(avgDaily)} 次/日）

【新增导入量 TOP10】
${formatTopList(top10All)}

【商城控件导入量 TOP10】
${formatTopList(top10Marketplace, getWidgetDisplayName)}
`;

  return report;
}

