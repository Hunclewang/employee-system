import { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts';
import api from '../utils/api';
import useAuthStore from '../stores/authStore';

const Dashboard = () => {
  const user = useAuthStore(state => state.user);
  const [stats, setStats] = useState(null);
  const [departmentData, setDepartmentData] = useState([]);
  const [positionLevelData, setPositionLevelData] = useState({ positions: [], levels: [] });
  const [trendData, setTrendData] = useState([]);
  const [loading, setLoading] = useState(true);

  const barChartRef = useRef(null);
  const pieChartRef = useRef(null);
  const lineChartRef = useRef(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, deptRes, posRes, trendRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/dashboard/department-distribution'),
        api.get('/dashboard/position-level-distribution'),
        api.get('/dashboard/hire-resign-trend')
      ]);

      setStats(statsRes.data.data);
      setDepartmentData(deptRes.data.data);
      setPositionLevelData(posRes.data.data);
      setTrendData(trendRes.data.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (departmentData.length > 0 && barChartRef.current) {
      const chart = echarts.init(barChartRef.current);
      const option = {
        title: {
          text: '部门人数分布',
          left: 'center',
          textStyle: {
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: departmentData.map(item => item.department_name),
          axisLabel: {
            rotate: 30
          }
        },
        yAxis: {
          type: 'value'
        },
        series: [{
          name: '人数',
          type: 'bar',
          data: departmentData.map(item => item.count),
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#667eea' },
              { offset: 1, color: '#764ba2' }
            ])
          },
          label: {
            show: true,
            position: 'top',
            formatter: '{c}人',
            fontSize: 12,
            fontWeight: 'bold',
            color: '#333'
          }
        }]
      };
      chart.setOption(option);

      return () => chart.dispose();
    }
  }, [departmentData]);

  useEffect(() => {
    if (positionLevelData.positions.length > 0 && pieChartRef.current) {
      const chart = echarts.init(pieChartRef.current);
      const option = {
        title: {
          text: '岗位分布',
          left: 'center',
          textStyle: {
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c}人 ({d}%)'
        },
        legend: {
          orient: 'horizontal',
          bottom: 10,
          left: 'center',
          itemWidth: 14,
          itemHeight: 14,
          textStyle: {
            fontSize: 11
          }
        },
        series: [{
          name: '岗位',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2
          },
          label: {
            show: true,
            formatter: '{b}: {c}人'
          },
          data: positionLevelData.positions.map((item, index) => ({
            value: item.count,
            name: item.label,
            itemStyle: {
              color: ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272'][index % 6]
            }
          }))
        }]
      };
      chart.setOption(option);

      return () => chart.dispose();
    }
  }, [positionLevelData]);

  useEffect(() => {
    if (trendData.length > 0 && lineChartRef.current) {
      const chart = echarts.init(lineChartRef.current);
      const option = {
        title: {
          text: '近12个月入职/离职趋势',
          left: 'center',
          textStyle: {
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: ['入职', '离职'],
          bottom: 10
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '15%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: trendData.map(item => item.month)
        },
        yAxis: {
          type: 'value',
          show: true,
          axisLabel: {
            show: true,
            fontSize: 12
          },
          axisLine: {
            show: true
          },
          axisTick: {
            show: true
          },
          splitLine: {
            show: true,
            lineStyle: {
              type: 'dashed',
              color: '#e0e0e0'
            }
          }
        },
        series: [
          {
            name: '入职',
            type: 'line',
            smooth: true,
            data: trendData.map(item => item.hire_count),
            lineStyle: {
              color: '#52c41a',
              width: 3
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(82, 196, 26, 0.5)' },
                { offset: 1, color: 'rgba(82, 196, 26, 0.1)' }
              ])
            }
          },
          {
            name: '离职',
            type: 'line',
            smooth: true,
            data: trendData.map(item => item.resign_count),
            lineStyle: {
              color: '#ff4d4f',
              width: 3
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(255, 77, 79, 0.5)' },
                { offset: 1, color: 'rgba(255, 77, 79, 0.1)' }
              ])
            }
          }
        ]
      };
      chart.setOption(option);

      return () => chart.dispose();
    }
  }, [trendData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user || (user.role !== 'admin' && user.role !== 'hr')) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">权限不足，无法访问仪表盘</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">数据仪表盘</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-green-400 to-green-600 rounded-xl p-6 text-white shadow-lg">
          <div className="text-sm opacity-80 mb-2">在职人数</div>
          <div className="text-4xl font-bold">{stats?.active_count || 0}</div>
        </div>
        <div className="bg-gradient-to-br from-red-400 to-red-600 rounded-xl p-6 text-white shadow-lg">
          <div className="text-sm opacity-80 mb-2">离职人数</div>
          <div className="text-4xl font-bold">{stats?.resigned_count || 0}</div>
        </div>
        <div className="bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl p-6 text-white shadow-lg">
          <div className="text-sm opacity-80 mb-2">本月新入职</div>
          <div className="text-4xl font-bold">{stats?.new_hire_count || 0}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-4 shadow-lg h-80">
          <div ref={barChartRef} className="w-full h-full"></div>
        </div>
        <div className="space-y-6">
          <div className="bg-white rounded-xl p-4 shadow-lg h-44">
            <div ref={pieChartRef} className="w-full h-full"></div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-lg h-44">
            <div ref={lineChartRef} className="w-full h-full"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;