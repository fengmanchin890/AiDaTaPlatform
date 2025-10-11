import React, { useState, useCallback } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import Card from '../Common/Card';
import { Trash2, Settings, Maximize2, BarChart3, PieChart, LineChart, Map, AlertTriangle, Clock, TrendingUp } from 'lucide-react';

// 組件類型定義
interface Widget {
  id: string;
  type: string;
  title: string;
  icon: React.ReactNode;
  position: { x: number; y: number };
  size: { width: number; height: number };
  data?: any;
  config?: any;
}

interface DragDropDashboardProps {
  initialWidgets?: Widget[];
  onWidgetsChange?: (widgets: Widget[]) => void;
}

// 可拖拽的組件庫
const WIDGET_TYPES = [
  {
    type: 'risk-chart',
    title: '風險趨勢圖',
    icon: <TrendingUp className="h-4 w-4" />,
    defaultSize: { width: 400, height: 300 }
  },
  {
    type: 'supply-chain-map',
    title: '供應鏈地圖',
    icon: <Map className="h-4 w-4" />,
    defaultSize: { width: 600, height: 400 }
  },
  {
    type: 'weather-alert',
    title: '天氣警報',
    icon: <AlertTriangle className="h-4 w-4" />,
    defaultSize: { width: 300, height: 200 }
  },
  {
    type: 'performance-metrics',
    title: '績效指標',
    icon: <BarChart3 className="h-4 w-4" />,
    defaultSize: { width: 350, height: 250 }
  },
  {
    type: 'cost-analysis',
    title: '成本分析',
    icon: <PieChart className="h-4 w-4" />,
    defaultSize: { width: 400, height: 300 }
  },
  {
    type: 'timeline',
    title: '時間軸',
    icon: <Clock className="h-4 w-4" />,
    defaultSize: { width: 500, height: 150 }
  }
];

// 拖拽項目組件
const DraggableWidget: React.FC<{ widgetType: any }> = ({ widgetType }) => {
  const [{ isDragging }, drag] = useDrag({
    type: 'widget',
    item: { type: widgetType.type, title: widgetType.title, defaultSize: widgetType.defaultSize },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  return (
    <div
      ref={drag}
      className={`flex items-center p-3 border border-gray-200 rounded-lg cursor-move hover:border-blue-400 transition-colors ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      {widgetType.icon}
      <span className="ml-2 text-sm font-medium">{widgetType.title}</span>
    </div>
  );
};

// 儀表板上的組件
const DashboardWidget: React.FC<{
  widget: Widget;
  onUpdate: (id: string, updates: Partial<Widget>) => void;
  onDelete: (id: string) => void;
}> = ({ widget, onUpdate, onDelete }) => {
  const [{ isDragging }, drag] = useDrag({
    type: 'dashboard-widget',
    item: { id: widget.id },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [{ isOver }, drop] = useDrop({
    accept: 'widget',
    drop: (item: any) => {
      // 處理組件放置邏輯
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  const renderWidgetContent = () => {
    switch (widget.type) {
      case 'risk-chart':
        return (
          <div className="p-4">
            <h4 className="font-semibold mb-3">供應鏈風險趨勢</h4>
            <div className="h-48 bg-gradient-to-r from-red-100 to-yellow-100 rounded-lg flex items-center justify-center">
              <LineChart className="h-16 w-16 text-red-500" />
            </div>
            <div className="mt-2 text-xs text-gray-500">
              風險指數: 中 (0.65) | 趨勢: 上升
            </div>
          </div>
        );
      
      case 'supply-chain-map':
        return (
          <div className="p-4">
            <h4 className="font-semibold mb-3">供應鏈網路地圖</h4>
            <div className="h-64 bg-gradient-to-br from-blue-100 to-green-100 rounded-lg flex items-center justify-center">
              <Map className="h-20 w-20 text-blue-500" />
            </div>
            <div className="mt-2 text-xs text-gray-500">
              活躍節點: 12 | 連接狀態: 正常
            </div>
          </div>
        );
      
      case 'weather-alert':
        return (
          <div className="p-4">
            <h4 className="font-semibold mb-3">天氣警報</h4>
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-6 w-6 text-orange-500" />
              <div>
                <p className="text-sm font-medium">颱風警報</p>
                <p className="text-xs text-gray-500">可能影響南部供應商</p>
              </div>
            </div>
          </div>
        );
      
      case 'performance-metrics':
        return (
          <div className="p-4">
            <h4 className="font-semibold mb-3">績效指標</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">95%</div>
                <div className="text-xs text-gray-500">準時配送</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">87%</div>
                <div className="text-xs text-gray-500">庫存效率</div>
              </div>
            </div>
          </div>
        );
      
      case 'cost-analysis':
        return (
          <div className="p-4">
            <h4 className="font-semibold mb-3">成本分析</h4>
            <div className="h-48 bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg flex items-center justify-center">
              <PieChart className="h-16 w-16 text-purple-500" />
            </div>
            <div className="mt-2 text-xs text-gray-500">
              本月成本: NT$ 2.3M | 較上月: -5%
            </div>
          </div>
        );
      
      case 'timeline':
        return (
          <div className="p-4">
            <h4 className="font-semibold mb-3">關鍵事件時間軸</h4>
            <div className="flex items-center space-x-4">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <div className="text-sm">供應商A確認訂單</div>
              <div className="text-xs text-gray-500">2小時前</div>
            </div>
          </div>
        );
      
      default:
        return <div className="p-4 text-center text-gray-500">未知組件類型</div>;
    }
  };

  return (
    <div
      ref={(node) => {
        drag(node);
        drop(node);
      }}
      className={`relative border-2 rounded-lg ${
        isDragging ? 'opacity-50' : ''
      } ${isOver ? 'border-blue-400 bg-blue-50' : 'border-gray-200'}`}
      style={{
        width: widget.size.width,
        height: widget.size.height,
        position: 'absolute',
        left: widget.position.x,
        top: widget.position.y,
      }}
    >
      {/* 組件標題欄 */}
      <div className="flex items-center justify-between p-2 bg-gray-50 border-b">
        <div className="flex items-center">
          {widget.icon}
          <span className="ml-2 text-sm font-medium">{widget.title}</span>
        </div>
        <div className="flex items-center space-x-1">
          <button
            onClick={() => onUpdate(widget.id, { size: { width: widget.size.width * 1.2, height: widget.size.height * 1.2 } })}
            className="p-1 hover:bg-gray-200 rounded"
          >
            <Maximize2 className="h-3 w-3" />
          </button>
          <button
            onClick={() => {/* 開啟設定 */}}
            className="p-1 hover:bg-gray-200 rounded"
          >
            <Settings className="h-3 w-3" />
          </button>
          <button
            onClick={() => onDelete(widget.id)}
            className="p-1 hover:bg-red-200 rounded"
          >
            <Trash2 className="h-3 w-3 text-red-500" />
          </button>
        </div>
      </div>
      
      {/* 組件內容 */}
      {renderWidgetContent()}
    </div>
  );
};

// 主儀表板組件
const DragDropDashboard: React.FC<DragDropDashboardProps> = ({
  initialWidgets = [],
  onWidgetsChange
}) => {
  const [widgets, setWidgets] = useState<Widget[]>(initialWidgets);
  const [nextId, setNextId] = useState(1);

  const handleWidgetsChange = useCallback((newWidgets: Widget[]) => {
    setWidgets(newWidgets);
    onWidgetsChange?.(newWidgets);
  }, [onWidgetsChange]);

  const addWidget = useCallback((widgetType: any, position: { x: number; y: number }) => {
    const newWidget: Widget = {
      id: `widget-${nextId}`,
      type: widgetType.type,
      title: widgetType.title,
      icon: widgetType.icon,
      position,
      size: widgetType.defaultSize,
    };
    
    setNextId(prev => prev + 1);
    handleWidgetsChange([...widgets, newWidget]);
  }, [widgets, nextId, handleWidgetsChange]);

  const updateWidget = useCallback((id: string, updates: Partial<Widget>) => {
    const newWidgets = widgets.map(widget =>
      widget.id === id ? { ...widget, ...updates } : widget
    );
    handleWidgetsChange(newWidgets);
  }, [widgets, handleWidgetsChange]);

  const deleteWidget = useCallback((id: string) => {
    const newWidgets = widgets.filter(widget => widget.id !== id);
    handleWidgetsChange(newWidgets);
  }, [widgets, handleWidgetsChange]);

  const handleDrop = useCallback((item: any, monitor: any) => {
    const delta = monitor.getDifferenceFromInitialOffset();
    const position = {
      x: Math.max(0, (monitor.getClientOffset()?.x || 0) - 200),
      y: Math.max(0, (monitor.getClientOffset()?.y || 0) - 100),
    };
    
    addWidget(item, position);
  }, [addWidget]);

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="flex h-screen bg-gray-50">
        {/* 組件庫側邊欄 */}
        <div className="w-64 bg-white border-r border-gray-200 p-4">
          <h3 className="text-lg font-semibold mb-4">組件庫</h3>
          <div className="space-y-2">
            {WIDGET_TYPES.map((widgetType) => (
              <DraggableWidget key={widgetType.type} widgetType={widgetType} />
            ))}
          </div>
        </div>

        {/* 儀表板區域 */}
        <div className="flex-1 relative overflow-hidden">
          <div className="absolute inset-0 bg-white">
            <DropZone onDrop={handleDrop}>
              {widgets.map((widget) => (
                <DashboardWidget
                  key={widget.id}
                  widget={widget}
                  onUpdate={updateWidget}
                  onDelete={deleteWidget}
                />
              ))}
            </DropZone>
          </div>
        </div>

        {/* 屬性面板 */}
        <div className="w-64 bg-white border-l border-gray-200 p-4">
          <h3 className="text-lg font-semibold mb-4">屬性面板</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                儀表板名稱
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="我的供應鏈儀表板"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                自動刷新間隔
              </label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                <option value="30">30 秒</option>
                <option value="60">1 分鐘</option>
                <option value="300">5 分鐘</option>
                <option value="0">手動刷新</option>
              </select>
            </div>

            <div className="pt-4 border-t">
              <button className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700">
                保存儀表板
              </button>
            </div>
          </div>
        </div>
      </div>
    </DndProvider>
  );
};

// 放置區域組件
const DropZone: React.FC<{
  children: React.ReactNode;
  onDrop: (item: any, monitor: any) => void;
}> = ({ children, onDrop }) => {
  const [{ isOver }, drop] = useDrop({
    accept: 'widget',
    drop: onDrop,
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  return (
    <div
      ref={drop}
      className={`w-full h-full relative ${isOver ? 'bg-blue-50' : ''}`}
      style={{ minHeight: '600px' }}
    >
      {children}
      
      {/* 網格背景 */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, #f3f4f6 1px, transparent 1px),
            linear-gradient(to bottom, #f3f4f6 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px'
        }}
      />
    </div>
  );
};

export default DragDropDashboard;
