# 基于 YOLOv5 的自动图像目标检测与标注系统

一个功能完整的图像目标检测与标注平台，集成了 YOLOv5 模型的自动检测、手动标注、模型训练、数据预处理和多格式导出等功能。支持 COCO、VOC 及自定义数据集，提供直观的 Web 界面和完善的数据管理功能。

## ✨ 核心功能

### 🎯 检测与标注
- **自动目标检测**：基于 YOLOv5 的实时目标检测
- **手动标注**：Canvas 绘制标注框，支持拖拽、缩放、删除
- **批量处理**：一键批量检测多张图像
- **状态持久化**：页面刷新数据不丢失（基于 Pinia + localStorage）

### 🔧 数据预处理
- **图像增强**：支持缩放、旋转、翻转、亮度/对比度/饱和度/色调调整
- **质量检测**：基于拉普拉斯方差的模糊度检测
- **批量增强**：批量应用图像增强操作
- **预览对比**：实时预览原图与处理后效果

### 📊 模型训练
- **自定义训练**：支持使用自定义数据集训练 YOLOv5 模型
- **参数配置**：灵活配置训练参数（epochs、batch size、学习率等）

### 📁 数据集管理
- **多格式支持**：COCO、VOC、自定义数据集
- **数据集上传**：拖拽上传图像和标注文件
- **数据集统计**：查看类别分布、图像数量

### 📤 数据导出
- **多格式导出**：YOLO、COCO、Pascal VOC、JSON
- **批量导出**：支持批量导出标注数据
- **下载管理**：导出记录管理和下载

## 🛠️ 技术栈

### 后端技术
- **FastAPI**：高性能异步 Web 框架
- **YOLOv5**：目标检测模型
- **PyTorch**：深度学习框架
- **OpenCV**：图像处理
- **Pillow**：图像增强
- **Uvicorn**：ASGI 服务器

### 前端技术
- **Vue 3**：渐进式 JavaScript 框架（Composition API）
- **Element Plus**：Vue 3 UI 组件库
- **Pinia**：Vue 状态管理（支持持久化）
- **Vite**：下一代前端构建工具
- **Axios**：HTTP 客户端
- **ECharts**：数据可视化

## 🚀 快速开始

### 环境要求
- Python 3.8+
- Node.js 16+
- CUDA (可选，用于 GPU 加速)

### 安装步骤

#### 1. 克隆仓库
```bash
git clone https://github.com/lcyxkwy/Automatic-Target-Detection-and-Labeling-System-Based-on-YOLOv5.git
cd Automatic-Target-Detection-and-Labeling-System-Based-on-YOLOv5
```

#### 2. 安装后端依赖
```bash
cd backend
pip install -r requirements.txt
```

#### 3. 下载 YOLOv5 预训练权重
```bash
# 下载权重文件到 yolov5/ 目录
cd ../yolov5
wget https://github.com/ultralytics/yolov5/releases/download/v7.0/yolov5s.pt
# 或手动下载: https://github.com/ultralytics/yolov5/releases
```

#### 4. 安装前端依赖
```bash
cd ../frontend
npm install
```

### 启动服务

#### 启动后端服务
```bash
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### 启动前端开发服务器
```bash
cd frontend
npm run dev
```

#### 访问系统
- 🌐 前端界面: http://localhost:3000
- 📚 API 文档: http://localhost:8000/docs
- 🔧 Redoc 文档: http://localhost:8000/redoc

## 📁 项目结构

```
├── backend/                          # 后端服务
│   ├── app/
│   │   ├── api/                     # API 路由模块
│   │   │   ├── detection.py         # 目标检测 API
│   │   │   ├── annotation.py        # 标注管理 API
│   │   │   ├── preprocessing.py     # 数据预处理 API
│   │   │   ├── training.py          # 模型训练 API
│   │   │   ├── dataset.py           # 数据集管理 API
│   │   │   └── export.py            # 数据导出 API
│   │   ├── services/                # 业务服务层
│   │   ├── config.py                # 配置管理
│   │   ├── main.py                  # FastAPI 应用入口
│   │   └── models.py                # Pydantic 数据模型
│   ├── requirements.txt             # Python 依赖
│   └── custom_classes.json          # 自定义类别配置
│
├── frontend/                         # 前端应用
│   ├── src/
│   │   ├── api/                     # API 接口封装
│   │   │   └── index.js             # 统一 API 调用
│   │   ├── views/                   # 页面组件
│   │   │   ├── Home.vue             # 首页
│   │   │   ├── Detection.vue        # 检测与标注页面
│   │   │   ├── Batch.vue            # 批量处理页面
│   │   │   ├── Preprocessing.vue    # 数据预处理页面
│   │   │   ├── Training.vue         # 模型训练页面
│   │   │   ├── Dataset.vue          # 数据集管理页面
│   │   │   └── Export.vue           # 导出管理页面
│   │   ├── stores/                  # Pinia 状态管理
│   │   │   ├── batchStore.js        # 批量处理状态
│   │   │   └── preprocessingStore.js # 预处理状态
│   │   ├── router/                  # Vue Router 路由
│   │   ├── styles/                  # 全局样式
│   │   ├── App.vue                  # 根组件
│   │   └── main.js                  # 应用入口
│   ├── package.json                 # Node.js 依赖
│   └── vite.config.js               # Vite 配置
│
├── yolov5/                           # YOLOv5 目标检测框架
│   ├── models/                      # 模型定义
│   ├── utils/                       # 工具函数
│   ├── data/                        # 数据集配置
│   ├── train.py                     # 训练脚本
│   ├── detect.py                    # 检测脚本
│   └── yolov5s.pt                   # 预训练权重
│
├── datasets/                         # 标准数据集
│   ├── coco/                        # COCO 数据集
│   └── VOC/                         # Pascal VOC 数据集
│
├── custom_datasets/                  # 自定义数据集
├── uploads/                          # 上传文件目录
│   ├── images/                      # 原始图像
│   ├── annotations/                 # 标注文件
│   ├── temp/                        # 临时文件
│   └── augmented/                   # 增强后图像
│
├── exports/                          # 导出文件目录
└── README.md                         # 项目文档
```

## 📖 功能说明

### 检测与标注页面
- 上传图像并使用 YOLOv5 进行自动检测
- 选择检测模型和自定义类别
- 手动添加、编辑、删除标注框
- 保存标注数据到数据库
- 支持 keep-alive 缓存，页面切换不丢失状态

### 批量处理页面
- 批量上传多张图像
- 一键执行批量检测
- 查看检测结果列表
- 点击结果跳转到标注页面继续编辑
- 检测结果持久化存储

### 数据预处理页面
- **图像增强**：调整尺寸、旋转、翻转、调整亮度/对比度/饱和度/色调
- **质量检测**：基于拉普拉斯方差检测图像模糊度（阈值可调：50-2000）
- **批量增强**：批量应用增强操作
- **预览功能**：实时预览原图和处理后效果
- **网格/列表切换**：批量结果支持网格和列表视图

### 模型训练页面
- 选择数据集和模型配置
- 配置训练参数（epochs、batch size、image size、学习率等）
- 实时监控训练进度
- 查看训练日志和指标

### 数据集管理页面
- 管理 COCO、VOC 和自定义数据集
- 上传图像和标注文件
- 查看数据集统计信息
- 数据集格式验证

### 导出管理页面
- 选择导出格式（YOLO、COCO、Pascal VOC、JSON）
- 批量导出标注数据
- 下载导出文件
- 导出历史记录管理

## 🔧 开发指南

### 后端开发
```bash
# 安装依赖
cd backend
pip install -r requirements.txt

# 运行开发服务器
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# 查看 API 文档
# 访问 http://localhost:8000/docs
```

### 前端开发
```bash
# 安装依赖
cd frontend
npm install

# 运行开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产版本
npm run preview
```

### 代码规范
- **后端**：遵循 PEP 8 规范
- **前端**：遵循 Vue 3 风格指南
- **提交信息**：使用语义化提交（Conventional Commits）

## 🐛 常见问题

### 1. 启动后端时提示 CUDA 不可用
- 安装 CPU 版本的 PyTorch：`pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu`

### 2. 前端无法连接后端
- 检查后端是否正常运行（http://localhost:8000/docs）
- 检查 Vite 代理配置（`frontend/vite.config.js`）

### 3. 质量检测结果全部为合格
- 调整模糊阈值（默认 300，清晰图像通常 500-3000，模糊图像 < 200）

### 4. 页面刷新后数据丢失
- 已通过 Pinia + localStorage 解决状态持久化

## 📝 更新日志

### v1.0.0 (2026-01-11)
- ✅ 完成核心检测与标注功能
- ✅ 实现批量处理和状态持久化
- ✅ 优化质量检测阈值范围（50-2000）
- ✅ 修复图像增强刷新后原图不显示问题
- ✅ 添加批量增强网格预览功能
- ✅ 修复数据集路径查找错误

## 📄 许可证

MIT License

Copyright (c) 2026

---

## 📧 联系方式

- GitHub: [@lcyxkwy](https://github.com/lcyxkwy)
- 项目地址: [Automatic-Target-Detection-and-Labeling-System-Based-on-YOLOv5](https://github.com/lcyxkwy/Automatic-Target-Detection-and-Labeling-System-Based-on-YOLOv5)
