<template>
  <div class="preprocessing-page">
    <div class="page-title">数据预处理</div>
    
    <el-tabs v-model="activeTab" type="border-card">
      <!-- 图像增强 -->
      <el-tab-pane label="图像增强" name="augment">
        <el-row :gutter="20">
          <el-col :span="10">
            <div class="upload-section">
              <h4>上传图像</h4>
              <el-upload
                ref="augmentUploadRef"
                v-model:file-list="augmentFiles"
                :auto-upload="false"
                :limit="1"
                accept="image/*"
                drag
                :on-exceed="handleExceed"
              >
                <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
                <div class="el-upload__text">拖拽图像到此处或点击上传</div>
              </el-upload>
              <!-- 已选文件显示和清空按钮 -->
              <div v-if="augmentFiles.length > 0" class="selected-file-info">
                <span class="file-name">{{ augmentFiles[0]?.name }}</span>
                <el-button type="danger" size="small" @click="clearAugmentFile">
                  <el-icon><Delete /></el-icon> 清空
                </el-button>
              </div>
            </div>
            
            <div class="params-section">
              <h4>增强参数</h4>
              
              <el-form label-position="top" size="small">
                <el-row :gutter="15">
                  <el-col :span="12">
                    <el-form-item label="调整宽度">
                      <el-input-number 
                        v-model="augmentParams.resize_width" 
                        :min="0" 
                        placeholder="可选"
                        style="width: 100%"
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="调整高度">
                      <el-input-number 
                        v-model="augmentParams.resize_height" 
                        :min="0"
                        placeholder="可选"
                        style="width: 100%"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
                
                <el-form-item label="旋转角度">
                  <el-slider 
                    v-model="augmentParams.rotate" 
                    :min="-180" 
                    :max="180"
                    show-input
                  />
                </el-form-item>
                
                <el-row :gutter="15">
                  <el-col :span="12">
                    <el-form-item>
                      <el-checkbox v-model="augmentParams.flip_horizontal">
                        水平翻转
                      </el-checkbox>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item>
                      <el-checkbox v-model="augmentParams.flip_vertical">
                        垂直翻转
                      </el-checkbox>
                    </el-form-item>
                  </el-col>
                </el-row>
                
                <el-form-item label="亮度调整 (0.5-2.0)">
                  <el-slider 
                    v-model="augmentParams.brightness" 
                    :min="0.5" 
                    :max="2"
                    :step="0.1"
                    show-input
                  />
                </el-form-item>
                
                <el-form-item label="对比度调整 (0.5-2.0)">
                  <el-slider 
                    v-model="augmentParams.contrast" 
                    :min="0.5" 
                    :max="2"
                    :step="0.1"
                    show-input
                  />
                </el-form-item>
                
                <el-form-item label="饱和度调整 (0.5-2.0)">
                  <el-slider 
                    v-model="augmentParams.saturation" 
                    :min="0.5" 
                    :max="2"
                    :step="0.1"
                    show-input
                  />
                </el-form-item>
                
                <el-form-item label="色调偏移 (-180-180)">
                  <el-slider 
                    v-model="augmentParams.hue_shift" 
                    :min="-180" 
                    :max="180"
                    show-input
                  />
                </el-form-item>
              </el-form>
              
              <el-button 
                type="primary" 
                :loading="augmenting"
                :disabled="augmentFiles.length === 0"
                @click="applyAugmentation"
                style="width: 100%"
              >
                应用增强
              </el-button>
              
              <el-button 
                @click="resetAugmentParams"
                style="width: 100%; margin-top: 10px;"
              >
                重置参数
              </el-button>
            </div>
          </el-col>
          
          <el-col :span="14">
            <div class="preview-section">
              <h4>预览对比</h4>
              <div class="preview-compare">
                <div class="preview-item">
                  <div class="preview-label">原始图像</div>
                  <div class="preview-image">
                    <img 
                      v-if="originalPreview" 
                      :src="originalPreview" 
                      alt="原始图像"
                    />
                    <el-empty v-else description="请上传图像" :image-size="60" />
                  </div>
                </div>
                <div class="preview-arrow">
                  <el-icon><Right /></el-icon>
                </div>
                <div class="preview-item">
                  <div class="preview-label">增强结果</div>
                  <div class="preview-image">
                    <img 
                      v-if="augmentedPreview" 
                      :src="augmentedPreview" 
                      alt="增强结果"
                    />
                    <el-empty v-else description="等待增强" :image-size="60" />
                  </div>
                </div>
              </div>
              
              <div v-if="augmentResult" class="result-info">
                <el-descriptions :column="2" border size="small">
                  <el-descriptions-item label="原始尺寸">
                    {{ augmentResult.original_size?.width }} × {{ augmentResult.original_size?.height }}
                  </el-descriptions-item>
                  <el-descriptions-item label="增强后尺寸">
                    {{ augmentResult.augmented_size?.width }} × {{ augmentResult.augmented_size?.height }}
                  </el-descriptions-item>
                </el-descriptions>
                
                <div class="result-actions" style="margin-top: 15px; display: flex; gap: 10px;">
                  <el-button type="primary" @click="downloadAugmented">
                    <el-icon><Download /></el-icon> 下载图片
                  </el-button>
                  <el-button type="success" @click="useForDetection">
                    <el-icon><VideoPlay /></el-icon> 用于检测
                  </el-button>
                </div>
              </div>
            </div>
          </el-col>
        </el-row>
      </el-tab-pane>
      
      <!-- 质量检测 -->
      <el-tab-pane label="质量检测" name="quality">
        <el-row :gutter="20">
          <el-col :span="8">
            <div class="upload-section">
              <h4>上传图像</h4>
              <el-upload
                ref="qualityUploadRef"
                v-model:file-list="qualityFiles"
                :auto-upload="false"
                accept="image/*"
                multiple
                drag
              >
                <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
                <div class="el-upload__text">拖拽图像到此处或点击上传</div>
                <template #tip>
                  <div class="el-upload__tip">支持批量上传检测</div>
                </template>
              </el-upload>
            </div>
            
            <div class="params-section">
              <h4>检测参数</h4>
              <el-form label-position="top">
                <el-form-item label="模糊度阈值（拉普拉斯方差）">
                  <el-slider 
                    v-model="qualityParams.blur_threshold" 
                    :min="50" 
                    :max="2000"
                    :step="50"
                    show-input
                  />
                  <div class="param-tip">清晰度分数低于此阈值将被判定为模糊（清晰图像通常 500+，模糊图像通常 < 200）</div>
                </el-form-item>
              </el-form>
              
              <el-button 
                type="primary" 
                :loading="checking"
                :disabled="qualityFiles.length === 0"
                @click="checkQuality"
                style="width: 100%"
              >
                开始检测 ({{ qualityFiles.length }} 张)
              </el-button>
            </div>
          </el-col>
          
          <el-col :span="16">
            <div class="quality-results">
              <div class="results-header">
                <h4>检测结果</h4>
                <div v-if="qualityResults.length > 0" class="quality-stats">
                  <el-tag type="success">
                    合格: {{ qualityResults.filter(r => !r.is_blurry).length }}
                  </el-tag>
                  <el-tag type="danger">
                    模糊: {{ qualityResults.filter(r => r.is_blurry).length }}
                  </el-tag>
                  <el-tag type="info">
                    质量率: {{ qualityRate }}%
                  </el-tag>
                </div>
              </div>
              
              <el-table 
                :data="qualityResults" 
                v-loading="checking"
                max-height="400"
              >
                <el-table-column prop="filename" label="文件名" />
                <el-table-column prop="blur_score" label="清晰度分数" width="120">
                  <template #default="{ row }">
                    {{ row.blur_score?.toFixed(2) }}
                  </template>
                </el-table-column>
                <el-table-column prop="quality" label="质量" width="100">
                  <template #default="{ row }">
                    <el-tag :type="row.is_blurry ? 'danger' : 'success'" size="small">
                      {{ row.quality }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="状态" width="80">
                  <template #default="{ row }">
                    <el-icon v-if="row.is_blurry" color="#F56C6C"><CircleClose /></el-icon>
                    <el-icon v-else color="#67C23A"><CircleCheck /></el-icon>
                  </template>
                </el-table-column>
              </el-table>
              
              <el-empty v-if="qualityResults.length === 0 && !checking" description="请上传图像进行质量检测" />
            </div>
          </el-col>
        </el-row>
      </el-tab-pane>
      
      <!-- 批量增强 -->
      <el-tab-pane label="批量增强" name="batch">
        <el-row :gutter="20">
          <el-col :span="10">
            <div class="upload-section">
              <h4>批量上传</h4>
              <el-upload
                v-model:file-list="batchFiles"
                :auto-upload="false"
                accept="image/*"
                multiple
                drag
              >
                <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
                <div class="el-upload__text">拖拽图像到此处或点击上传</div>
              </el-upload>
              <div class="file-count">已选择 {{ batchFiles.length }} 个文件</div>
            </div>
            
            <div class="params-section">
              <h4>批量增强配置</h4>
              <el-form label-position="top" size="small">
                <el-form-item label="统一调整尺寸">
                  <el-row :gutter="10">
                    <el-col :span="12">
                      <el-input-number 
                        v-model="batchParams.resize[0]" 
                        :min="0"
                        placeholder="宽度"
                        style="width: 100%"
                      />
                    </el-col>
                    <el-col :span="12">
                      <el-input-number 
                        v-model="batchParams.resize[1]" 
                        :min="0"
                        placeholder="高度"
                        style="width: 100%"
                      />
                    </el-col>
                  </el-row>
                </el-form-item>
                
                <el-form-item>
                  <el-checkbox v-model="batchParams.flip_horizontal">
                    水平翻转
                  </el-checkbox>
                </el-form-item>
                
                <el-form-item label="亮度调整">
                  <el-slider 
                    v-model="batchParams.brightness" 
                    :min="0.5" 
                    :max="2"
                    :step="0.1"
                    show-input
                  />
                </el-form-item>
                
                <el-form-item label="对比度调整">
                  <el-slider 
                    v-model="batchParams.contrast" 
                    :min="0.5" 
                    :max="2"
                    :step="0.1"
                    show-input
                  />
                </el-form-item>
              </el-form>
              
              <el-button 
                type="primary" 
                :loading="batchProcessing"
                :disabled="batchFiles.length === 0"
                @click="batchAugment"
                style="width: 100%"
              >
                开始批量增强
              </el-button>
            </div>
          </el-col>
          
          <el-col :span="14">
            <div class="batch-results">
              <div class="results-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <h4 style="margin: 0;">处理结果</h4>
                <el-space>
                  <el-radio-group v-model="batchViewMode" size="small">
                    <el-radio-button value="grid">
                      <el-icon><Grid /></el-icon>
                    </el-radio-button>
                    <el-radio-button value="list">
                      <el-icon><List /></el-icon>
                    </el-radio-button>
                  </el-radio-group>
                  <el-button 
                    v-if="batchResults.filter(r => r.success).length > 0"
                    type="primary"
                    size="small"
                    @click="downloadAllAugmented"
                  >
                    <el-icon><Download /></el-icon> 下载全部
                  </el-button>
                </el-space>
              </div>
              
              <el-progress 
                v-if="batchProcessing"
                :percentage="batchProgress"
                :status="batchProgress === 100 ? 'success' : ''"
              />
              
              <!-- 网格预览模式 -->
              <div v-if="batchViewMode === 'grid' && batchResults.length > 0" class="batch-grid-view">
                <div 
                  v-for="(result, index) in batchResults" 
                  :key="index"
                  class="batch-grid-item"
                  :class="{ 'is-error': !result.success }"
                  @click="result.success && previewBatchImage(result)"
                >
                  <div class="batch-image-wrapper">
                    <img 
                      v-if="result.success && result.augmented_path" 
                      :src="result.augmented_path" 
                      :alt="result.original_name"
                    />
                    <div v-else class="error-placeholder">
                      <el-icon color="#F56C6C"><CircleClose /></el-icon>
                      <span>失败</span>
                    </div>
                  </div>
                  <div class="batch-image-name" :title="result.original_name">
                    {{ result.original_name }}
                  </div>
                  <div v-if="result.success" class="batch-image-actions">
                    <el-button size="small" type="primary" link @click.stop="downloadSingleAugmented(result.augmented_path)">
                      <el-icon><Download /></el-icon>
                    </el-button>
                  </div>
                </div>
              </div>
              
              <!-- 列表模式 -->
              <el-table v-if="batchViewMode === 'list'" :data="batchResults" max-height="400">
                <el-table-column prop="original_name" label="原文件名" />
                <el-table-column label="状态" width="100">
                  <template #default="{ row }">
                    <el-tag :type="row.success ? 'success' : 'danger'" size="small">
                      {{ row.success ? '成功' : '失败' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="150" v-if="batchResults.some(r => r.success)">
                  <template #default="{ row }">
                    <el-space v-if="row.success">
                      <el-button type="primary" size="small" link @click="previewBatchImage(row)">
                        预览
                      </el-button>
                      <el-button type="primary" size="small" link @click="downloadSingleAugmented(row.augmented_path)">
                        下载
                      </el-button>
                    </el-space>
                  </template>
                </el-table-column>
                <el-table-column prop="error" label="错误信息" v-if="batchResults.some(r => r.error)" />
              </el-table>
              
              <el-empty v-if="batchResults.length === 0 && !batchProcessing" description="请上传图像进行批量增强" />
            </div>
          </el-col>
        </el-row>
      </el-tab-pane>
    </el-tabs>
    
    <!-- 批量增强图片预览对话框 -->
    <el-dialog v-model="showBatchPreview" title="图片预览" width="800px">
      <div class="batch-preview-content" v-if="currentPreviewImage">
        <img :src="currentPreviewImage.augmented_path" :alt="currentPreviewImage.original_name" />
        <div class="preview-filename">{{ currentPreviewImage.original_name }}</div>
      </div>
      <template #footer>
        <el-button @click="showBatchPreview = false">关闭</el-button>
        <el-button type="primary" @click="downloadSingleAugmented(currentPreviewImage?.augmented_path)">
          <el-icon><Download /></el-icon> 下载
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onActivated } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import api from '@/api'
import { usePreprocessingStore } from '@/stores/preprocessingStore'

const router = useRouter()
const store = usePreprocessingStore()

// 使用 store 中的 activeTab
const activeTab = computed({
  get: () => store.activeTab,
  set: (val) => { store.activeTab = val; store.saveToStorage() }
})

// 图像增强
const augmentUploadRef = ref(null)
const augmentFiles = ref([])
const augmenting = ref(false)

// 使用 store 中的增强结果和原始预览
const originalPreview = computed(() => store.originalPreview)
const augmentedPreview = computed(() => store.augmentedPreview)
const augmentResult = computed(() => store.augmentResult)

const augmentParams = reactive({
  resize_width: store.augmentParams.resize_width,
  resize_height: store.augmentParams.resize_height,
  rotate: store.augmentParams.rotate,
  flip_horizontal: store.augmentParams.flip_horizontal,
  flip_vertical: store.augmentParams.flip_vertical,
  brightness: store.augmentParams.brightness,
  contrast: store.augmentParams.contrast,
  saturation: store.augmentParams.saturation,
  hue_shift: store.augmentParams.hue_shift
})

// 质量检测
const qualityUploadRef = ref(null)
const qualityFiles = ref([])
const checking = ref(false)

// 使用 store 中的质量检测结果
const qualityResults = computed({
  get: () => store.qualityResults,
  set: (val) => store.setQualityResults(val)
})

const qualityParams = reactive({
  blur_threshold: store.qualityParams.blur_threshold
})

// 批量增强
const batchFiles = ref([])
const batchProcessing = ref(false)
const batchProgress = ref(0)
const batchViewMode = ref('grid')  // 'grid' | 'list'
const showBatchPreview = ref(false)
const currentPreviewImage = ref(null)

// 使用 store 中的批量结果
const batchResults = computed({
  get: () => store.batchResults,
  set: (val) => store.setBatchResults(val)
})

const batchParams = reactive({
  resize: [...store.batchParams.resize],
  flip_horizontal: store.batchParams.flip_horizontal,
  brightness: store.batchParams.brightness,
  contrast: store.batchParams.contrast
})

// 计算属性
const qualityRate = computed(() => store.qualityRate)

// 监听文件变化，更新预览
watch(augmentFiles, (files) => {
  if (files.length > 0) {
    const file = files[0].raw
    const blobUrl = URL.createObjectURL(file)
    // 清除之前的增强结果，但保留原始预览
    store.clearAugmentedOnly()
    // 设置新的原始预览
    store.setOriginalPreview(blobUrl)
    store.saveToStorage()
  } else {
    // 文件被清空时，不清除已有的服务器路径（刷新后恢复用）
    // 只有主动调用 clearAugmentFile 才清除
  }
})

const handleExceed = () => {
  ElMessage.warning('只能上传一个文件，请先删除已选文件')
}

// 清空已选择的增强图片文件
const clearAugmentFile = () => {
  augmentFiles.value = []
  store.clearAugmentResult()
}

const applyAugmentation = async () => {
  if (augmentFiles.value.length === 0) return
  
  augmenting.value = true
  
  try {
    const formData = new FormData()
    formData.append('file', augmentFiles.value[0].raw)
    
    if (augmentParams.resize_width) {
      formData.append('resize_width', augmentParams.resize_width)
    }
    if (augmentParams.resize_height) {
      formData.append('resize_height', augmentParams.resize_height)
    }
    if (augmentParams.rotate !== 0) {
      formData.append('rotate', augmentParams.rotate)
    }
    formData.append('flip_horizontal', augmentParams.flip_horizontal)
    formData.append('flip_vertical', augmentParams.flip_vertical)
    if (augmentParams.brightness !== 1.0) {
      formData.append('brightness', augmentParams.brightness)
    }
    if (augmentParams.contrast !== 1.0) {
      formData.append('contrast', augmentParams.contrast)
    }
    if (augmentParams.saturation !== 1.0) {
      formData.append('saturation', augmentParams.saturation)
    }
    if (augmentParams.hue_shift !== 0) {
      formData.append('hue_shift', augmentParams.hue_shift)
    }
    
    const res = await api.augmentImage(formData)
    // 使用 store 保存结果
    store.setAugmentResult(res.data)
    
    ElMessage.success('增强完成')
    
  } catch (error) {
    ElMessage.error('增强失败: ' + error.message)
  } finally {
    augmenting.value = false
  }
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
  store.resetAugmentParams()
}

const checkQuality = async () => {
  if (qualityFiles.value.length === 0) return
  
  checking.value = true
  store.clearQualityResults()
  
  try {
    const formData = new FormData()
    qualityFiles.value.forEach(file => {
      formData.append('files', file.raw)
    })
    formData.append('blur_threshold', qualityParams.blur_threshold)
    
    const res = await api.batchQualityCheck(formData)
    store.setQualityResults(res.data.results)
    
    ElMessage.success(`检测完成，质量率: ${res.data.quality_rate}%`)
    
  } catch (error) {
    ElMessage.error('检测失败: ' + error.message)
  } finally {
    checking.value = false
  }
}

const batchAugment = async () => {
  if (batchFiles.value.length === 0) return
  
  batchProcessing.value = true
  batchProgress.value = 0
  store.clearBatchResults()
  
  try {
    const formData = new FormData()
    batchFiles.value.forEach(file => {
      formData.append('files', file.raw)
    })
    
    const operations = {
      resize: batchParams.resize[0] && batchParams.resize[1] ? batchParams.resize : null,
      flip_horizontal: batchParams.flip_horizontal,
      brightness: batchParams.brightness !== 1.0 ? batchParams.brightness : null,
      contrast: batchParams.contrast !== 1.0 ? batchParams.contrast : null
    }
    
    formData.append('operations', JSON.stringify(operations))
    
    const res = await api.batchAugment(formData)
    store.setBatchResults(res.data.results)
    batchProgress.value = 100
    
    ElMessage.success(`批量增强完成，成功 ${res.data.results.filter(r => r.success).length} 张`)
    
  } catch (error) {
    ElMessage.error('批量增强失败: ' + error.message)
  } finally {
    batchProcessing.value = false
  }
}

// 下载单张增强图片
const downloadAugmented = () => {
  if (!augmentResult.value?.augmented_path) return
  downloadSingleAugmented(augmentResult.value.augmented_path)
}

// 下载单个文件
const downloadSingleAugmented = (path) => {
  if (!path) return
  const link = document.createElement('a')
  link.href = path
  link.download = path.split('/').pop()
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// 预览批量增强图片
const previewBatchImage = (result) => {
  currentPreviewImage.value = result
  showBatchPreview.value = true
}

// 下载全部增强图片
const downloadAllAugmented = () => {
  const successResults = batchResults.value.filter(r => r.success && r.augmented_path)
  
  if (successResults.length === 0) {
    ElMessage.warning('没有可下载的文件')
    return
  }
  
  // 逐个下载（简单实现）
  successResults.forEach((result, index) => {
    setTimeout(() => {
      downloadSingleAugmented(result.augmented_path)
    }, index * 300) // 每个文件间隔300ms
  })
  
  ElMessage.success(`开始下载 ${successResults.length} 个文件`)
}

// 用于检测
const useForDetection = () => {
  if (!augmentResult.value?.augmented_path) return
  
  // 将增强后的图片路径存储到 sessionStorage，然后跳转
  sessionStorage.setItem('preloadImagePath', augmentResult.value.augmented_path)
  router.push('/detection')
}
</script>

<style lang="scss" scoped>
.preprocessing-page {
  h4 {
    font-size: 14px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 15px;
  }
  
  .upload-section {
    margin-bottom: 20px;
    
    .selected-file-info {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 10px;
      padding: 8px 12px;
      background: #f0f9eb;
      border: 1px solid #e1f3d8;
      border-radius: 4px;
      
      .file-name {
        font-size: 13px;
        color: #67c23a;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 200px;
      }
    }
  }
  
  .params-section {
    background: #f9f9f9;
    padding: 15px;
    border-radius: 8px;
  }
  
  .param-tip {
    font-size: 12px;
    color: #909399;
    margin-top: 4px;
  }
  
  .preview-section {
    .preview-compare {
      display: flex;
      align-items: center;
      gap: 20px;
      
      .preview-item {
        flex: 1;
        
        .preview-label {
          font-size: 12px;
          color: #909399;
          margin-bottom: 8px;
          text-align: center;
        }
        
        .preview-image {
          border: 1px solid #ebeef5;
          border-radius: 8px;
          overflow: hidden;
          height: 300px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f5f5f5;
          
          img {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
          }
        }
      }
      
      .preview-arrow {
        font-size: 24px;
        color: #409EFF;
      }
    }
    
    .result-info {
      margin-top: 15px;
    }
  }
  
  .quality-results {
    .results-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
      
      h4 {
        margin-bottom: 0;
      }
      
      .quality-stats {
        display: flex;
        gap: 10px;
      }
    }
  }
  
  .batch-results {
    h4 {
      margin-bottom: 15px;
    }
  }
  
  .batch-grid-view {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 12px;
    max-height: 450px;
    overflow-y: auto;
    padding: 5px;
    
    .batch-grid-item {
      border: 1px solid #ebeef5;
      border-radius: 8px;
      overflow: hidden;
      cursor: pointer;
      transition: all 0.3s;
      position: relative;
      
      &:hover {
        border-color: #409EFF;
        box-shadow: 0 2px 12px rgba(64, 158, 255, 0.2);
        
        .batch-image-actions {
          opacity: 1;
        }
      }
      
      &.is-error {
        cursor: default;
        border-color: #fde2e2;
        background: #fef0f0;
      }
      
      .batch-image-wrapper {
        height: 100px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #f5f5f5;
        overflow: hidden;
        
        img {
          max-width: 100%;
          max-height: 100%;
          object-fit: cover;
        }
        
        .error-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
          color: #F56C6C;
          font-size: 12px;
        }
      }
      
      .batch-image-name {
        padding: 6px 8px;
        font-size: 12px;
        color: #606266;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        text-align: center;
        background: #fff;
      }
      
      .batch-image-actions {
        position: absolute;
        top: 5px;
        right: 5px;
        opacity: 0;
        transition: opacity 0.3s;
        background: rgba(255, 255, 255, 0.9);
        border-radius: 4px;
        padding: 2px;
      }
    }
  }
  
  .batch-preview-content {
    text-align: center;
    
    img {
      max-width: 100%;
      max-height: 500px;
      object-fit: contain;
      border-radius: 8px;
    }
    
    .preview-filename {
      margin-top: 10px;
      color: #606266;
      font-size: 14px;
    }
  }
  
  .file-count {
    margin-top: 10px;
    font-size: 14px;
    color: #409EFF;
  }
}
</style>
