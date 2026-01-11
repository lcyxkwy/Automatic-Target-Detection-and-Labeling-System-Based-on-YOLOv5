import { defineStore } from 'pinia'
import { ref, reactive, computed } from 'vue'

// 预处理状态管理
export const usePreprocessingStore = defineStore('preprocessing', () => {
  // 当前激活的 tab
  const activeTab = ref('augment')
  
  // 图像增强状态
  const augmentResult = ref(null)
  const augmentedPreview = ref(null)
  const originalPreview = ref(null)
  
  const augmentParams = reactive({
    resize_width: null,
    resize_height: null,
    rotate: 0,
    flip_horizontal: false,
    flip_vertical: false,
    brightness: 1.0,
    contrast: 1.0,
    saturation: 1.0,
    hue_shift: 0
  })
  
  // 质量检测状态
  const qualityResults = ref([])
  const qualityParams = reactive({
    blur_threshold: 300  // 拉普拉斯方差阈值，低于此值判定为模糊
  })
  
  // 批量增强状态
  const batchResults = ref([])
  const batchParams = reactive({
    resize: [640, 640],
    flip_horizontal: false,
    brightness: 1.0,
    contrast: 1.0
  })
  
  // 计算属性
  const qualityRate = computed(() => {
    if (qualityResults.value.length === 0) return 0
    const goodCount = qualityResults.value.filter(r => !r.is_blurry).length
    return Math.round((goodCount / qualityResults.value.length) * 100)
  })

  // 方法
  const setAugmentResult = (result) => {
    augmentResult.value = result
    if (result?.augmented_path) {
      augmentedPreview.value = result.augmented_path
    }
    if (result?.original_path) {
      originalPreview.value = result.original_path
    }
    saveToStorage()
  }

  const setOriginalPreview = (preview) => {
    originalPreview.value = preview
  }

  const setAugmentedPreview = (preview) => {
    augmentedPreview.value = preview
    saveToStorage()
  }

  const setQualityResults = (results) => {
    qualityResults.value = results
    saveToStorage()
  }

  const setBatchResults = (results) => {
    batchResults.value = results
    saveToStorage()
  }

  const resetAugmentParams = () => {
    augmentParams.resize_width = null
    augmentParams.resize_height = null
    augmentParams.rotate = 0
    augmentParams.flip_horizontal = false
    augmentParams.flip_vertical = false
    augmentParams.brightness = 1.0
    augmentParams.contrast = 1.0
    augmentParams.saturation = 1.0
    augmentParams.hue_shift = 0
  }

  const clearAugmentResult = () => {
    augmentResult.value = null
    augmentedPreview.value = null
    originalPreview.value = null
    saveToStorage()
  }

  // 只清除增强结果，保留原始预览
  const clearAugmentedOnly = () => {
    augmentResult.value = null
    augmentedPreview.value = null
    saveToStorage()
  }

  const clearQualityResults = () => {
    qualityResults.value = []
    saveToStorage()
  }

  const clearBatchResults = () => {
    batchResults.value = []
    saveToStorage()
  }

  // 保存到 localStorage
  const saveToStorage = () => {
    try {
      const dataToSave = {
        activeTab: activeTab.value,
        augmentResult: augmentResult.value,
        augmentedPreview: augmentedPreview.value,
        originalPreview: originalPreview.value,
        augmentParams: { ...augmentParams },
        qualityResults: qualityResults.value,
        qualityParams: { ...qualityParams },
        batchResults: batchResults.value,
        batchParams: { ...batchParams }
      }
      localStorage.setItem('preprocessingStore', JSON.stringify(dataToSave))
    } catch (e) {
      console.error('保存预处理状态失败:', e)
    }
  }

  // 从 localStorage 恢复
  const loadFromStorage = () => {
    try {
      const saved = localStorage.getItem('preprocessingStore')
      if (saved) {
        const data = JSON.parse(saved)
        if (data.activeTab) activeTab.value = data.activeTab
        if (data.augmentResult) augmentResult.value = data.augmentResult
        if (data.augmentedPreview) augmentedPreview.value = data.augmentedPreview
        if (data.originalPreview) originalPreview.value = data.originalPreview
        if (data.augmentParams) Object.assign(augmentParams, data.augmentParams)
        if (data.qualityResults) qualityResults.value = data.qualityResults
        if (data.qualityParams) Object.assign(qualityParams, data.qualityParams)
        if (data.batchResults) batchResults.value = data.batchResults
        if (data.batchParams) Object.assign(batchParams, data.batchParams)
      }
    } catch (e) {
      console.error('恢复预处理状态失败:', e)
    }
  }

  // 初始化时加载
  loadFromStorage()

  return {
    // 状态
    activeTab,
    augmentResult,
    augmentedPreview,
    originalPreview,
    augmentParams,
    qualityResults,
    qualityParams,
    batchResults,
    batchParams,
    // 计算属性
    qualityRate,
    // 方法
    setAugmentResult,
    setOriginalPreview,
    setAugmentedPreview,
    setQualityResults,
    setBatchResults,
    resetAugmentParams,
    clearAugmentResult,
    clearAugmentedOnly,
    clearQualityResults,
    clearBatchResults,
    saveToStorage,
    loadFromStorage
  }
})
