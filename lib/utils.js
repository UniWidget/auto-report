import { BUILTIN_WIDGET_CODES } from './builtin-widgets.js';

/**
 * 格式化数字，添加千分位
 * @param {number} num - 数字
 * @returns {string} 格式化后的字符串
 */
export function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * 判断是否为内置控件
 * @param {string} widgetCode - 控件代码
 * @returns {boolean}
 */
export function isBuiltinWidget(widgetCode) {
  return BUILTIN_WIDGET_CODES.includes(widgetCode);
}

/**
 * 计算新增量
 * @param {Object} currentData - 当前数据 { WIDGET_NAME: count }
 * @param {Object} historicalData - 历史数据 { WIDGET_NAME: count }
 * @returns {Object} 新增量数据 { WIDGET_NAME: { increase, current, previous } }
 */
export function calculateIncreases(currentData, historicalData) {
  const increases = {};
  
  // 遍历当前数据，计算新增量
  for (const [widget, currentCount] of Object.entries(currentData)) {
    const previousCount = historicalData[widget] || 0;
    const increase = currentCount - previousCount;
    
    increases[widget] = {
      increase,
      current: currentCount,
      previous: previousCount
    };
  }
  
  // 处理历史数据中存在但当前数据中不存在的控件（减少的情况）
  for (const [widget, previousCount] of Object.entries(historicalData)) {
    if (!(widget in currentData)) {
      increases[widget] = {
        increase: -previousCount,
        current: 0,
        previous: previousCount
      };
    }
  }
  
  return increases;
}

/**
 * 获取 TOP N 控件（按新增量排序）
 * @param {Object} increases - 新增量数据
 * @param {number} topN - 前 N 名
 * @param {Function} filterFn - 可选的过滤函数
 * @returns {Array} 排序后的数组 [{ widget, increase, current, previous }, ...]
 */
export function getTopWidgets(increases, topN = 10, filterFn = null) {
  let entries = Object.entries(increases).map(([widget, data]) => ({
    widget,
    ...data
  }));
  
  // 应用过滤函数
  if (filterFn) {
    entries = entries.filter(filterFn);
  }
  
  // 按新增量降序排序
  entries.sort((a, b) => b.increase - a.increase);
  
  // 只返回新增量大于0的
  entries = entries.filter(e => e.increase > 0);
  
  return entries.slice(0, topN);
}

/**
 * 计算总新增量
 * @param {Object} increases - 新增量数据
 * @returns {number} 总新增量
 */
export function calculateTotalIncrease(increases) {
  return Object.values(increases)
    .reduce((sum, item) => sum + Math.max(0, item.increase), 0);
}

