/**
 * 小程序事件类型定义
 * 为所有事件处理器提供类型安全
 */

// 基础事件类型
export interface BaseEvent<T = any> {
  type: string;
  timeStamp: number;
  target: {
    id: string;
    dataset: Record<string, any>;
    [key: string]: any;
  };
  currentTarget: {
    id: string;
    dataset: Record<string, any>;
    [key: string]: any;
  };
  detail: T;
}

// 输入事件
export interface InputEvent extends BaseEvent<{
  value: string;
  cursor?: number;
  keyCode?: number;
}> {}

// Picker 选择器事件
export interface PickerChangeEvent extends BaseEvent<{
  value: number | string | number[];
}> {}

// 日期选择器事件
export interface DatePickerChangeEvent extends BaseEvent<{
  value: string; // YYYY-MM-DD 格式
}> {}

// Tap 点击事件
export interface TapEvent extends BaseEvent<{
  x: number;
  y: number;
}> {}

// 长按事件
export interface LongPressEvent extends BaseEvent<{
  x: number;
  y: number;
}> {}

// 滚动事件
export interface ScrollEvent extends BaseEvent<{
  scrollLeft: number;
  scrollTop: number;
  scrollHeight: number;
  scrollWidth: number;
  deltaX: number;
  deltaY: number;
}> {}

// 触底事件
export interface ReachBottomEvent extends BaseEvent<{}> {}

// 下拉刷新事件
export interface RefresherRefreshEvent extends BaseEvent<{}> {}

// Form 提交事件
export interface FormSubmitEvent extends BaseEvent<{
  value: Record<string, any>;
  formId: string;
}> {}

// Form 重置事件
export interface FormResetEvent extends BaseEvent<{}> {}

// 带自定义数据的事件泛型
export interface CustomEvent<T = any> extends BaseEvent<T> {
  currentTarget: {
    id: string;
    dataset: T;
    [key: string]: any;
  };
}

// 常用的数据集类型
export interface RecordDataset {
  record: any;
  index?: number;
}

export interface IndexDataset {
  index: number;
}

export interface IdDataset {
  id: string;
}

