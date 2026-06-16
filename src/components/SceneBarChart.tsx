import React from 'react'
import ReactECharts from 'echarts-for-react'
import type { SceneApplication } from '../types'

interface SceneBarChartProps {
  data: SceneApplication[]
  onSceneClick?: (scene: SceneApplication) => void
}

const SceneBarChart: React.FC<SceneBarChartProps> = ({ data, onSceneClick }) => {
  const categoryColors: Record<string, string> = {
    manufacturing: '#00d4ff',
    inspection: '#06b6d4',
    healthcare: '#ec4899',
    logistics: '#10b981',
    security: '#f59e0b',
    agriculture: '#84cc16',
    rescue: '#ef4444',
    education: '#8b5cf6',
    service: '#3b82f6'
  }

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(15, 40, 71, 0.95)',
      borderColor: 'rgba(0, 212, 255, 0.5)',
      textStyle: { color: '#e0f4ff' },
      formatter: (params: any) => {
        const item = params[0]
        const scene = data[item.dataIndex]
        return `
          <div style="padding: 8px;">
            <div style="font-weight: bold; color: #00d4ff; margin-bottom: 8px;">${scene.name}</div>
            <div>进度: <span style="color: #10b981;">${scene.progress}%</span></div>
            <div>部署机器人: <span style="color: #00d4ff;">${scene.robotCount}</span> 台</div>
            <div>测试用例: ${scene.testCases} 项</div>
            <div>成功率: <span style="color: #10b981;">${scene.successRate}%</span></div>
          </div>
        `
      }
    },
    grid: {
      left: '3%',
      right: '5%',
      bottom: '15%',
      top: '8%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: data.map(d => d.name),
      axisLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.3)' } },
      axisLabel: {
        color: '#94a3b8',
        rotate: 30,
        fontSize: 11,
        interval: 0
      }
    },
    yAxis: [
      {
        type: 'value',
        name: '进度 (%)',
        max: 100,
        axisLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.3)' } },
        axisLabel: { color: '#94a3b8' },
        splitLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.1)' } }
      },
      {
        type: 'value',
        name: '机器人 (台)',
        axisLine: { lineStyle: { color: 'rgba(0, 212, 255, 0.3)' } },
        axisLabel: { color: '#94a3b8' },
        splitLine: { show: false }
      }
    ],
    series: [
      {
        name: '验证进度',
        type: 'bar',
        barWidth: '40%',
        data: data.map((d, i) => ({
          value: d.progress,
          itemStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: categoryColors[d.category] || '#00d4ff' },
                { offset: 1, color: (categoryColors[d.category] || '#00d4ff') + '30' }
              ]
            },
            borderRadius: [4, 4, 0, 0]
          }
        })),
        label: {
          show: true,
          position: 'top',
          color: '#00d4ff',
          fontSize: 11,
          formatter: '{c}%'
        }
      },
      {
        name: '部署数量',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        lineStyle: { color: '#f59e0b', width: 2 },
        itemStyle: { color: '#f59e0b' },
        data: data.map(d => d.robotCount),
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(245, 158, 11, 0.3)' },
              { offset: 1, color: 'rgba(245, 158, 11, 0.02)' }
            ]
          }
        }
      }
    ]
  }

  const handleClick = (params: any) => {
    if (onSceneClick && params.dataIndex !== undefined) {
      onSceneClick(data[params.dataIndex])
    }
  }

  return (
    <ReactECharts
      option={option}
      style={{ height: '100%', width: '100%' }}
      onEvents={{ click: handleClick }}
      opts={{ renderer: 'canvas' }}
    />
  )
}

export default SceneBarChart
