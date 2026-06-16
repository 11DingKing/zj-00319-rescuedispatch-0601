import React from 'react'
import ReactECharts from 'echarts-for-react'
import type { OperationData } from '../types'

interface OperationLineChartProps {
  data: OperationData[]
}

const OperationLineChart: React.FC<OperationLineChartProps> = ({ data }) => {
  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 40, 71, 0.95)',
      borderColor: 'rgba(0, 212, 255, 0.5)',
      textStyle: { color: '#e0f4ff' },
      axisPointer: {
        type: 'cross',
        crossStyle: { color: 'rgba(0, 212, 255, 0.3)' }
      }
    },
    legend: {
      data: ['作业时长', '任务数', '成功率'],
      textStyle: { color: '#94a3b8', fontSize: 11 },
      top: 0,
      itemWidth: 16,
      itemHeight: 8
    },
    grid: {
      left: '3%',
      right: '5%',
      bottom: '3%',
      top: '18%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: data.map(d => d.date),
      axisLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.3)' } },
      axisLabel: { color: '#94a3b8', fontSize: 10 }
    },
    yAxis: [
      {
        type: 'value',
        name: '时长/任务',
        axisLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.3)' } },
        axisLabel: { color: '#94a3b8' },
        splitLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.08)', type: 'dashed' } }
      },
      {
        type: 'value',
        name: '成功率 (%)',
        min: 85,
        max: 100,
        axisLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.3)' } },
        axisLabel: { color: '#94a3b8', formatter: '{value}%' },
        splitLine: { show: false }
      }
    ],
    series: [
      {
        name: '作业时长',
        type: 'line',
        smooth: true,
        symbol: 'none',
        lineStyle: { color: '#00d4ff', width: 2 },
        data: data.map(d => d.totalHours),
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(0, 212, 255, 0.4)' },
              { offset: 1, color: 'rgba(0, 212, 255, 0.01)' }
            ]
          }
        }
      },
      {
        name: '任务数',
        type: 'line',
        smooth: true,
        symbol: 'none',
        lineStyle: { color: '#f59e0b', width: 2 },
        data: data.map(d => d.totalTasks),
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(245, 158, 11, 0.3)' },
              { offset: 1, color: 'rgba(245, 158, 11, 0.01)' }
            ]
          }
        }
      },
      {
        name: '成功率',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        symbol: 'circle',
        symbolSize: 5,
        lineStyle: { color: '#10b981', width: 2 },
        itemStyle: { color: '#10b981' },
        data: data.map(d => d.successRate)
      }
    ]
  }

  return (
    <ReactECharts
      option={option}
      style={{ height: '100%', width: '100%' }}
      opts={{ renderer: 'canvas' }}
    />
  )
}

export default OperationLineChart
