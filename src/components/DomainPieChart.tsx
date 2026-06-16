import React from 'react'
import ReactECharts from 'echarts-for-react'
import type { DomainDeployment } from '../types'

interface DomainPieChartProps {
  data: DomainDeployment[]
  onDomainClick?: (domain: DomainDeployment) => void
}

const DomainPieChart: React.FC<DomainPieChartProps> = ({ data, onDomainClick }) => {
  const colors = ['#00d4ff', '#10b981', '#f59e0b']
  const total = data.reduce((sum, d) => sum + d.count, 0)

  const option = {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(15, 40, 71, 0.95)',
      borderColor: 'rgba(0, 212, 255, 0.5)',
      textStyle: { color: '#e0f4ff' },
      formatter: (params: any) => {
        const item = data[params.dataIndex]
        const percent = ((item.count / total) * 100).toFixed(1)
        return `
          <div style="padding: 8px;">
            <div style="font-weight: bold; color: ${colors[params.dataIndex]}; margin-bottom: 8px;">${item.name}</div>
            <div>部署数量: <span style="color: #00d4ff;">${item.count.toLocaleString()}</span> 台</div>
            <div>占比: <span style="color: #10b981;">${percent}%</span></div>
            <div>增长率: <span style="color: #f59e0b;">+${item.growth}%</span></div>
          </div>
        `
      }
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      itemWidth: 12,
      itemHeight: 12,
      textStyle: { color: '#94a3b8', fontSize: 12 },
      formatter: (name: string) => {
        const item = data.find(d => d.name === name)
        if (!item) return name
        const percent = ((item.count / total) * 100).toFixed(1)
        return `${name}  ${percent}%`
      }
    },
    series: [
      {
        name: '领域部署',
        type: 'pie',
        radius: ['45%', '70%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: 6,
          borderColor: '#0a1628',
          borderWidth: 3
        },
        label: {
          show: true,
          position: 'outside',
          color: '#e0f4ff',
          fontSize: 11,
          formatter: (params: any) => {
            return [
              '{name|' + params.name + '}',
              '{value|' + params.value.toLocaleString() + '}'
            ].join('\n')
          },
          rich: {
            name: { color: '#94a3b8', fontSize: 11, lineHeight: 18 },
            value: { color: '#00d4ff', fontSize: 14, fontWeight: 'bold', lineHeight: 20 }
          }
        },
        labelLine: {
          lineStyle: { color: 'rgba(0, 212, 255, 0.4)' }
        },
        emphasis: {
          scale: true,
          scaleSize: 8,
          itemStyle: {
            shadowBlur: 20,
            shadowColor: 'rgba(0, 212, 255, 0.5)'
          }
        },
        data: data.map((d, i) => ({
          value: d.count,
          name: d.name,
          itemStyle: {
            color: {
              type: 'radial',
              x: 0.5, y: 0.5, r: 0.5,
              colorStops: [
                { offset: 0, color: colors[i] + '90' },
                { offset: 1, color: colors[i] }
              ]
            }
          }
        }))
      },
      {
        name: '总计',
        type: 'pie',
        radius: [0, '30%'],
        center: ['35%', '50%'],
        label: {
          show: true,
          position: 'center',
          formatter: () => [
            '{total|' + total.toLocaleString() + '}',
            '{label|总台数}'
          ].join('\n'),
          rich: {
            total: { color: '#00d4ff', fontSize: 22, fontWeight: 'bold', lineHeight: 28, textShadowBlur: 10, textShadowColor: '#00d4ff' },
            label: { color: '#64748b', fontSize: 12, lineHeight: 20 }
          }
        },
        data: [{
          value: 1,
          itemStyle: {
            color: {
              type: 'radial',
              x: 0.5, y: 0.5, r: 0.5,
              colorStops: [
                { offset: 0, color: 'rgba(0, 212, 255, 0.02)' },
                { offset: 1, color: 'rgba(0, 212, 255, 0.15)' }
              ]
            }
          }
        }]
      }
    ]
  }

  const handleClick = (params: any) => {
    if (onDomainClick && params.dataIndex !== undefined) {
      onDomainClick(data[params.dataIndex])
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

export default DomainPieChart
