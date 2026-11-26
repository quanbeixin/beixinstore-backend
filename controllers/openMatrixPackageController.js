const pool = require('../utils/db')
const MatrixPackageDeliveryPlatform = require('../models/MatrixPackageDeliveryPlatform')
const MatrixPackageVersion = require('../models/MatrixPackageVersion')
const {
  buildSignedGetObjectUrl,
  getOssConfigFromEnv,
} = require('../utils/oss')
const {
  buildMatrixPackageSideNotePolicyPayload,
} = require('../services/matrixPackageSideNoteUploadService')

const SIDE_NOTE_SECTIONS = [
  { type: 'DELIVERY', key: 'delivery', description: 'Google-PUSH信息补充' },
  { type: 'OPPO_PUSH', key: 'oppo_push', description: 'OPPO-PUSH信息补充' },
  { type: 'DESIGN', key: 'design', description: '设计侧补充' },
  { type: 'OPERATION', key: 'operation', description: '运营侧补充' },
  { type: 'FRONTEND', key: 'frontend', description: '前端补充' },
  { type: 'BACKEND', key: 'backend', description: 'GP初始化配置信息' },
  { type: 'DEVOPS', key: 'devops', description: '运维补充' },
  { type: 'ADVERTISING', key: 'advertising', description: '投放侧补充' },
  { type: 'REQUIREMENT', key: 'requirement', description: '需求侧补充' },
  { type: 'DEVELOPMENT', key: 'development', description: '研发侧补充' },
]

const FIELD_DEFINITIONS = {
  DELIVERY: [
    { name: 'prodAppId', description: '生产环境个推Push APP ID' },
    { name: 'prodAppKey', description: '生产环境个推PUSH APP KEY' },
    { name: 'prodAppSecret', description: '生产环境个推APPSecret' },
    { name: 'prodMasterSecret', description: '生产环境个推MasterSecret' },
    { name: 'testAppId', description: '测试环境个推Push APP ID' },
    { name: 'testAppKey', description: '测试环境个推PUSH APP KEY' },
    { name: 'testAppSecret', description: '测试环境个推APPSecret' },
    { name: 'testMasterSecret', description: '测试环境个推MasterSecret' },
  ],
  OPPO_PUSH: [
    { name: 'oppoAppId', description: 'oppoAppId' },
    { name: 'oppoAppKey', description: 'oppoAppKey' },
    { name: 'oppoDevAppSecret', description: 'Oppo 开发者平台 app 密钥' },
    { name: 'oppoPushAppSecret', description: 'Oppo Push平台 app 密钥' },
    { name: 'oppoMasterSecret', description: 'Oppo app master 密钥' },
  ],
  OPERATION: [
    { name: 'appOrigin', description: 'appOrigin' },
    { name: 'contactEmail', description: '联系邮箱' },
    { name: 'privacyPolicyUrl', description: '隐私政策网址' },
    { name: 'termsUrl', description: '服务条款网址' },
    { name: 'dataDeletionUrl', description: '数据删除说明网址' },
    { name: 'officialEmail', description: '官方邮箱' },
    { name: 'materialUrl', description: '运营提供物料地址链接' },
    { name: 'feedbackSurveyUrl', description: '用户反馈问卷地址' },
    { name: 'reportSurveyUrl', description: '举报问卷地址' },
    { name: 'reviewAccount', description: '送审账号' },
    { name: 'appName', description: '应用名称' },
    { name: 'shortDescription', description: '简短说明' },
    { name: 'prodGooglePlatformAppId', description: '生产环境Google平台应用ID' },
    { name: 'testGooglePlatformAppId', description: '测试环境Google平台应用ID' },
    { name: 'fullDescription', description: '完整说明' },
    { name: 'prodGooglePayPackageName', description: '生产环境谷歌支付包名' },
    { name: 'testGooglePayPackageName', description: '测试环境谷歌支付包名' },
  ],
  DESIGN: [
    { name: 'dynamicWatermarkImage', description: '动态水印图' },
    { name: 'emailLogoImage', description: '邮箱 logo 图' },
    { name: 'dynamicWatermarkBrandImage', description: '动态水印结尾品牌图' },
    { name: 'designPreviewUrl', description: '设计稿预览地址' },
    { name: 'designSliceDeliveryUrl', description: '设计资源切图交付' },
    { name: 'tokenDocUrl', description: 'TOKEN文档' },
    { name: 'productFiveImagesZipPackage', description: '商品5图的压缩包' },
  ],
  FRONTEND: [
    { name: 'appVersion', description: 'APP版本号' },
    { name: 'appConsoleUrl', description: 'APP谷歌平台发版地址' },
    { name: 'pushFcmFile', description: 'push-fcm文件' },
    { name: 'googleServiceJsonFile', description: 'google-service.json文件' },
    { name: 'prodSha1Fingerprint', description: '生产环境sha1指纹' },
    { name: 'prodSha256Fingerprint', description: '生产环境sha256指纹' },
    { name: 'prodReleaseDownloadUrl', description: '生产环境包下载地址' },
    { name: 'prodH5Url', description: 'H5生产环境' },
    { name: 'prodTrackingUrl', description: '生产环境埋点地址' },
    { name: 'testSha1Fingerprint', description: '测试环境sha1指纹' },
    { name: 'testSha256Fingerprint', description: '测试环境sha256指纹' },
    { name: 'testReleaseDownloadUrl', description: '测试环境包下载地址' },
    { name: 'testH5Url', description: 'H5测试环境' },
    { name: 'testTrackingUrl', description: '测试环境埋点地址' },
  ],
  BACKEND: [
    { name: 'coldStartInfo', description: '冷启信息' },
    { name: 'productDetail', description: '商品详情' },
    { name: 'addOnPackage', description: '加量包' },
    { name: 'subscription', description: '订阅' },
  ],
  DEVOPS: [
    { name: 'prodGoogleAuthClientId', description: '生产环境谷歌鉴权认证ClientId' },
    { name: 'prodGoogleAuthClientSecret', description: '生产环境谷歌鉴权认证ClientSecret' },
    { name: 'prodGooglePayCertificateUrl', description: '生产环境谷歌支付证书地址' },
    { name: 'prodGooglePayCertificateContent', description: '生产环境谷歌支付证书内容' },
    { name: 'testGoogleAuthClientId', description: '测试环境谷歌鉴权认证ClientId' },
    { name: 'testGoogleAuthClientSecret', description: '测试环境谷歌鉴权认证ClientSecret' },
    { name: 'testGooglePayCertificateUrl', description: '测试环境谷歌支付证书地址' },
    { name: 'testGooglePayCertificateContent', description: '测试环境谷歌支付证书内容' },
  ],
  ADVERTISING: [
    { name: 'MATRIX_FACEBOOK_INSTALL_DECRYPT_SECRET', description: 'Facebook 投放解析安装来源密钥' },
    { name: 'facebook_app_id', description: 'android 内 facebook app id 配置' },
    { name: 'facebook_client_token', description: 'android app 内 facebook 密钥' },
  ],
}

const PRODUCTION_NODE_DEFINITIONS = [
  {
    node_code: 'OPERATION_MATERIAL',
    node_name: '运营物料信息提供',
    description: '运营物料信息提供',
    owner_side: '运营',
    sort_order: 10,
  },
  {
    node_code: 'DESIGN_PRODUCTION',
    node_name: '前端空包构建上传',
    description: '前端空包构建上传',
    owner_side: '前端',
    sort_order: 20,
  },
  {
    node_code: 'BACKEND_SCRIPT',
    node_name: '后端脚本',
    description: '后端脚本',
    owner_side: '后端',
    sort_order: 30,
  },
  {
    node_code: 'FRONTEND_BUILD',
    node_name: '前端构建',
    description: '前端构建',
    owner_side: '前端',
    sort_order: 40,
  },
]

const PRODUCTION_NODE_STATUS_NAMES = {
  NOT_STARTED: '未开始',
  IN_PROGRESS: '进行中',
  COMPLETED: '已完成',
  BLOCKED: '阻塞',
}

const OPEN_WRITE_SECTION_MAP = {
  frontend: 'FRONTEND',
  operation: 'OPERATION',
  advertising: 'ADVERTISING',
}

const OPEN_OPERATION_TEXT_FIELDS = new Set([
  'prodGooglePlatformAppId',
  'testGooglePlatformAppId',
])

const OPEN_FRONTEND_TEXT_FIELDS = new Set([
  'appVersion',
  'appConsoleUrl',
  'prodSha1Fingerprint',
  'prodSha256Fingerprint',
  'prodReleaseDownloadUrl',
  'prodH5Url',
  'prodTrackingUrl',
  'testSha1Fingerprint',
  'testSha256Fingerprint',
  'testReleaseDownloadUrl',
  'testH5Url',
  'testTrackingUrl',
])

const OPEN_FRONTEND_FILE_FIELDS = new Set([
  'googleServiceJsonFile',
  'pushFcmFile',
])

const OPEN_FRONTEND_FIELDS = new Set([
  ...OPEN_FRONTEND_TEXT_FIELDS,
  ...OPEN_FRONTEND_FILE_FIELDS,
])

const OPEN_CLEARABLE_OVERRIDE_FIELDS = new Set([
  'prodH5Url',
  'prodTrackingUrl',
  'testH5Url',
  'testTrackingUrl',
])

const OPEN_VERSION_FIELDS = new Set(['version_number', 'version_info'])

const OPEN_ADVERTISING_TEXT_FIELDS = new Set([
  'MATRIX_FACEBOOK_INSTALL_DECRYPT_SECRET',
  'facebook_app_id',
  'facebook_client_token',
])

function normalizeText(value, maxLength = 255) {
  const text = String(value || '').trim()
  return text.length > maxLength ? text.slice(0, maxLength) : text
}

function normalizeH5PackageName(packageName) {
  return String(packageName || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function normalizeH5Domain(domainInfo) {
  return String(domainInfo || '')
    .trim()
    .split(/[\s,，;；]+/)[0]
    .replace(/^[a-z][a-z\d+.-]*:\/\//i, '')
    .split(/[/?#]/)[0]
    .replace(/^\.+|\.+$/g, '')
    .toLowerCase()
}

function normalizeDomainForMatch(value) {
  return String(value || '')
    .trim()
    .replace(/^[a-z][a-z\d+.-]*:\/\//i, '')
    .split(/[/?#]/)[0]
    .replace(/^\.+|\.+$/g, '')
    .toLowerCase()
}

function extractDomainCandidates(value) {
  return Array.from(new Set(
    String(value || '')
      .split(/[\s,，;；]+/)
      .map((item) => normalizeDomainForMatch(item))
      .filter(Boolean),
  ))
}

function buildGeneratedH5Values(row) {
  const packageName = normalizeH5PackageName(row?.package_name)
  const domain = normalizeH5Domain(row?.domain_info)
  return {
    prodH5Url: packageName && domain ? `https://${packageName}.app.${domain}` : '',
    testH5Url: packageName ? `https://${packageName}-itest.a1aws.geesdev.com` : '',
  }
}

function buildGeneratedTrackingValues(row) {
  const domain = normalizeH5Domain(row?.domain_info)
  return {
    prodTrackingUrl: domain ? `https://data.app.${domain}` : '',
    testTrackingUrl: 'https://aws-test-data.geesdev.com',
  }
}

function buildGeneratedAppConsoleUrl(row, operationValues = {}) {
  const developerAccountId = normalizeText(row?.developer_account_platform_id, 120)
  const prodGooglePlatformAppId = normalizeText(operationValues?.prodGooglePlatformAppId?.value || operationValues?.prodGooglePlatformAppId, 120)
  return developerAccountId && prodGooglePlatformAppId
    ? `https://play.google.com/console/u/0/developers/${developerAccountId}/app/${prodGooglePlatformAppId}/publishing`
    : ''
}

function buildGeneratedGooglePayPackageValues(row) {
  const appId = normalizeText(row?.app_id, 120)
  return {
    prodGooglePayPackageName: appId,
    testGooglePayPackageName: appId ? `${appId}.test` : '',
  }
}

function buildGeneratedOperationValues(row) {
  const packageName = normalizeH5PackageName(row?.package_name)
  const domain = normalizeH5Domain(row?.domain_info)
  return {
    contactEmail: row?.contact_email || '',
    officialEmail: domain ? `service@${domain}` : '',
    privacyPolicyUrl: packageName && domain ? `https://${packageName}.app.${domain}/privacy-policy` : '',
    termsUrl: packageName && domain ? `https://${packageName}.app.${domain}/privacy-terms` : '',
    dataDeletionUrl: packageName && domain ? `https://${packageName}.app.${domain}/faq` : '',
  }
}

function normalizePlatformCodes(value) {
  const source = Array.isArray(value)
    ? value
    : String(value || '').split(',')
  return Array.from(new Set(
    source
      .map((item) => normalizeText(item, 64).toUpperCase())
      .filter(Boolean),
  ))
}

function field(description, value) {
  return { description, value: value ?? '' }
}

function parseJsonObject(value) {
  if (!value) return {}
  if (typeof value === 'object' && !Array.isArray(value)) return value
  try {
    const parsed = JSON.parse(String(value || ''))
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

function hasMeaningfulOpenFieldValue(value) {
  if (value === false || value === true || Number.isFinite(value)) return true
  if (Array.isArray(value)) return value.some((item) => hasMeaningfulOpenFieldValue(item))
  if (value && typeof value === 'object') {
    if (value.object_key || value.object_url || value.file_name || value.url || value.download_url || value.preview_url) return true
    return Object.values(value).some((item) => hasMeaningfulOpenFieldValue(item))
  }
  return Boolean(String(value || '').trim())
}

function mergeFieldsPreservingExisting(currentContent = {}, fields = {}) {
  const nextContent = { ...currentContent }
  Object.entries(fields || {}).forEach(([key, value]) => {
    if (OPEN_CLEARABLE_OVERRIDE_FIELDS.has(key) && !hasMeaningfulOpenFieldValue(value)) {
      nextContent[key] = ''
      return
    }
    if (
      hasMeaningfulOpenFieldValue(currentContent[key]) &&
      !hasMeaningfulOpenFieldValue(value)
    ) {
      return
    }
    nextContent[key] = value
  })
  return nextContent
}

function verifyOpenApiToken(req, res) {
  const expectedToken = normalizeText(process.env.MATRIX_PACKAGE_OPEN_API_TOKEN, 500)
  const token = normalizeText(req.query?.token || req.body?.token || req.headers['x-open-api-token'], 500)
  if (!expectedToken) {
    res.status(503).json({ success: false, message: '开放接口 token 未配置' })
    return false
  }
  if (!token || token !== expectedToken) {
    res.status(401).json({ success: false, message: 'token 无效' })
    return false
  }
  return true
}

function getRequestMatch(req) {
  const source = req.body?.match && typeof req.body.match === 'object' && !Array.isArray(req.body.match)
    ? req.body.match
    : {}
  return {
    package_id: Number.parseInt(source.package_id || req.body?.package_id || req.query?.package_id || 0, 10) || 0,
    app_id: normalizeText(source.app_id || req.body?.app_id || req.query?.app_id, 120),
    package_name: normalizeText(source.package_name || req.body?.package_name || req.query?.package_name, 120),
    domain: normalizeDomainForMatch(
      source.domain ||
      source.domain_info ||
      req.body?.domain ||
      req.body?.domain_info ||
      req.query?.domain ||
      req.query?.domain_info,
    ),
  }
}

async function resolveOpenMatrixPackageByMatch(req, res) {
  const match = getRequestMatch(req)
  if (!match.package_id && !match.app_id && !match.package_name && !match.domain) {
    res.status(400).json({ success: false, message: '请提供 match.package_id / match.app_id / match.package_name / match.domain_info 之一' })
    return null
  }

  const where = ['deleted_at IS NULL']
  const params = []
  if (match.package_id) {
    where.push('id = ?')
    params.push(match.package_id)
  }
  if (match.app_id) {
    where.push('app_id = ?')
    params.push(match.app_id)
  }
  if (match.package_name) {
    where.push('package_name = ?')
    params.push(match.package_name)
  }

  const [rows] = await pool.query(
    `SELECT id, package_name, app_id, domain_info
     FROM matrix_packages
     WHERE ${where.join(' AND ')}
     ORDER BY id DESC`,
    params,
  )

  const candidates = match.domain
    ? (rows || []).filter((row) => extractDomainCandidates(row.domain_info).includes(match.domain))
    : (rows || [])

  if (candidates.length === 0) {
    res.status(404).json({ success: false, message: '未找到匹配的矩阵包' })
    return null
  }
  if (candidates.length > 1) {
    res.status(409).json({
      success: false,
      message: '匹配到多个矩阵包，请补充更精确的匹配条件',
      data: candidates.map((row) => ({
        package_id: Number(row.id),
        package_name: row.package_name || '',
        app_id: row.app_id || '',
        domain_info: row.domain_info || '',
      })),
    })
    return null
  }

  return candidates[0]
}

function normalizeOpenSection(value) {
  const key = normalizeText(value, 50).toLowerCase()
  return OPEN_WRITE_SECTION_MAP[key] || ''
}

function normalizeOpenFileFieldValue(value, { packageId, noteType, fieldName } = {}) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    const err = new Error(`${fieldName} 必须是文件对象`)
    err.statusCode = 400
    throw err
  }

  const oss = getOssConfigFromEnv()
  const objectKey = normalizeText(value.object_key, 1000).replace(/^\/+/, '')
  const expectedPrefix = `${normalizeText(oss?.uploadDir, 255).replace(/^\/+|\/+$/g, '')}/matrix-packages/${packageId}/${String(noteType || '').toLowerCase()}/${fieldName}/`
    .replace(/^\/+/, '')
  if (!oss || !objectKey || !objectKey.startsWith(expectedPrefix)) {
    const err = new Error(`${fieldName} 文件未使用本接口生成的上传凭证`)
    err.statusCode = 400
    throw err
  }

  return {
    file_name: normalizeText(value.file_name || value.filename || objectKey.split('/').pop(), 255),
    mime_type: normalizeText(value.mime_type || value.content_type, 100),
    file_size: Number(value.file_size || value.size || 0) || null,
    storage_provider: 'ALIYUN_OSS',
    bucket_name: normalizeText(value.bucket_name, 100) || oss.bucketName,
    object_key: objectKey,
    object_url: normalizeText(value.object_url || value.url, 1000) || null,
    uploaded_at: normalizeText(value.uploaded_at, 50) || new Date().toISOString(),
  }
}

function normalizeOpenFrontendFields(fields, packageId) {
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) {
    const err = new Error('sections.frontend 必须是对象')
    err.statusCode = 400
    throw err
  }

  const nextFields = {}
  Object.entries(fields).forEach(([fieldName, value]) => {
    if (!OPEN_FRONTEND_FIELDS.has(fieldName)) {
      const err = new Error(`字段不允许写入：frontend.${fieldName}`)
      err.statusCode = 400
      throw err
    }
    if (OPEN_FRONTEND_FILE_FIELDS.has(fieldName)) {
      nextFields[fieldName] = normalizeOpenFileFieldValue(value, {
        packageId,
        noteType: 'FRONTEND',
        fieldName,
      })
      return
    }
    nextFields[fieldName] = normalizeText(value, 10000)
  })
  return nextFields
}

function normalizeOpenVersionFields(fields) {
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) {
    const err = new Error('fields.version 必须是对象')
    err.statusCode = 400
    throw err
  }

  const nextFields = {}
  Object.entries(fields).forEach(([fieldName, value]) => {
    if (!OPEN_VERSION_FIELDS.has(fieldName)) {
      const err = new Error(`字段不允许写入：version.${fieldName}`)
      err.statusCode = 400
      throw err
    }
    nextFields[fieldName] = normalizeText(value, fieldName === 'version_info' ? 100000 : 80)
  })
  return nextFields
}

function normalizeOpenOperationFields(fields) {
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) {
    const err = new Error('sections.operation 必须是对象')
    err.statusCode = 400
    throw err
  }

  const nextFields = {}
  Object.entries(fields).forEach(([fieldName, value]) => {
    if (!OPEN_OPERATION_TEXT_FIELDS.has(fieldName)) {
      const err = new Error(`字段不允许写入：operation.${fieldName}`)
      err.statusCode = 400
      throw err
    }
    nextFields[fieldName] = normalizeText(value, 10000)
  })
  return nextFields
}

function normalizeOpenAdvertisingFields(fields) {
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) {
    const err = new Error('sections.advertising 必须是对象')
    err.statusCode = 400
    throw err
  }

  const nextFields = {}
  Object.entries(fields).forEach(([fieldName, value]) => {
    if (!OPEN_ADVERTISING_TEXT_FIELDS.has(fieldName)) {
      const err = new Error(`字段不允许写入：advertising.${fieldName}`)
      err.statusCode = 400
      throw err
    }
    nextFields[fieldName] = normalizeText(value, 10000)
  })
  return nextFields
}

async function mergeOpenSideNoteContent({ packageId, noteType, fields }) {
  const [noteRows] = await pool.query(
    `SELECT content
     FROM matrix_package_side_notes
     WHERE package_id = ? AND note_type = ?
     LIMIT 1`,
    [packageId, noteType],
  )
  const currentContent = parseJsonObject(noteRows?.[0]?.content)
  const nextContent = mergeFieldsPreservingExisting(currentContent, fields)
  const serializedContent = JSON.stringify(nextContent)
  await pool.query(
    `INSERT INTO matrix_package_side_notes
     (package_id, note_type, content, created_by, updated_by)
     VALUES (?, ?, ?, NULL, NULL)
     ON DUPLICATE KEY UPDATE
      content = VALUES(content),
      updated_by = VALUES(updated_by),
      updated_at = CURRENT_TIMESTAMP`,
    [packageId, noteType, serializedContent],
  )
  const [[updatedRow]] = await pool.query(
    `SELECT DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') AS updated_at
     FROM matrix_package_side_notes
     WHERE package_id = ? AND note_type = ?
     LIMIT 1`,
    [packageId, noteType],
  )
  return updatedRow?.updated_at || null
}

function parseCompanyEnglishName(rawExtraJson) {
  if (!rawExtraJson) return ''
  const parsed = parseJsonObject(rawExtraJson)
  if (Object.keys(parsed).length > 0) {
    return normalizeText(
      parsed.englishName || parsed.english_name || parsed.enName || parsed.extra_json || '',
      255,
    )
  }
  try {
    const value = JSON.parse(String(rawExtraJson))
    return typeof value === 'string' ? normalizeText(value, 255) : ''
  } catch {
    return normalizeText(rawExtraJson, 255)
  }
}

function isAttachmentValue(value) {
  return Boolean(
    value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    (value.object_key || value.object_url || value.file_name),
  )
}

function buildAttachmentUrl(attachment, { ossConfig, expireSeconds, contentDisposition = 'attachment' } = {}) {
  if (!isAttachmentValue(attachment)) return ''
  const storageProvider = normalizeText(attachment.storage_provider || attachment.provider, 64).toUpperCase()
  const objectKey = normalizeText(attachment.object_key, 1000).replace(/^\/+/, '')
  const objectUrl = normalizeText(attachment.object_url, 1000)

  if (storageProvider === 'ALIYUN_OSS' && ossConfig && objectKey) {
    const signedUrl = buildSignedGetObjectUrl({
      accessKeyId: ossConfig.accessKeyId,
      accessKeySecret: ossConfig.accessKeySecret,
      bucketName: normalizeText(attachment.bucket_name, 100) || ossConfig.bucketName,
      endpoint: ossConfig.endpoint,
      objectKey,
      expireSeconds,
      securityToken: ossConfig.securityToken,
      responseContentDisposition: contentDisposition,
      responseCacheControl: 'public,max-age=300',
    })
    if (signedUrl) return signedUrl
  }

  return objectUrl || ''
}

function normalizeFieldValue(value, options = {}) {
  if (isAttachmentValue(value)) {
    return {
      file_name: normalizeText(value.file_name || value.object_key || '', 255),
      mime_type: normalizeText(value.mime_type, 100),
      file_size: Number(value.file_size || 0) || null,
      url: buildAttachmentUrl(value, options),
      object_key: normalizeText(value.object_key, 1000),
      storage_provider: normalizeText(value.storage_provider || value.provider, 64),
      uploaded_at: value.uploaded_at || null,
    }
  }

  return value ?? ''
}

function buildSideNoteValue(noteType, content, options = {}) {
  const parsed = parseJsonObject(content)
  const definitions = FIELD_DEFINITIONS[noteType] || []
  const result = {}
  const describedKeys = new Set()

  definitions.forEach((definition) => {
    describedKeys.add(definition.name)
    result[definition.name] = field(
      definition.description,
      normalizeFieldValue(parsed[definition.name], options),
    )
  })

  Object.entries(parsed).forEach(([key, value]) => {
    if (describedKeys.has(key)) return
    result[key] = field(key, normalizeFieldValue(value, options))
  })

  return result
}

function buildProductionNodeValue(node) {
  const statusCode = normalizeText(node?.status_code || 'NOT_STARTED', 50)
  return {
    node_code: field('节点编码', node?.node_code || ''),
    node_name: field('节点名称', node?.node_name || ''),
    owner_side: field('负责侧', node?.owner_side || ''),
    status: field('节点状态', {
      code: statusCode,
      name: PRODUCTION_NODE_STATUS_NAMES[statusCode] || statusCode,
    }),
    block_reason: field('阻塞原因', node?.block_reason || ''),
    owner_name: field('责任人', node?.owner_display_name || node?.owner_name || ''),
    expected_delivery_date: field('预期交付时间', node?.expected_delivery_date || null),
    started_by_name: field('开始操作人', node?.started_by_name || ''),
    started_at: field('开始时间', node?.started_at || null),
    completed_by_name: field('完成操作人', node?.completed_by_name || ''),
    completed_at: field('完成时间', node?.completed_at || null),
    updated_by_name: field('最近更新人', node?.updated_by_name || ''),
    updated_at: field('最近更新时间', node?.updated_at || null),
  }
}

function buildProductionNodes(row, productionNodesByPackageId) {
  const rows = productionNodesByPackageId.get(Number(row.id)) || new Map()
  return PRODUCTION_NODE_DEFINITIONS.map((definition) => {
    const node = rows.get(definition.node_code) || {}
    return field(definition.description, buildProductionNodeValue({
      ...definition,
      ...node,
      node_code: definition.node_code,
      node_name: definition.node_name,
      owner_side: definition.owner_side,
    }))
  })
}

function buildPackageResponse(row, sideNotesByPackageId, productionNodesByPackageId, options = {}) {
  const sideNotes = sideNotesByPackageId.get(Number(row.id)) || new Map()
  const deliveryPlatforms = options.deliveryPlatformsByPackageId?.get(Number(row.id)) || []
  const platformCodes = deliveryPlatforms.length > 0
    ? deliveryPlatforms.map((item) => item.platform_code).filter(Boolean)
    : normalizePlatformCodes(row.platform)
  const channelCodes = Array.from(new Set(deliveryPlatforms.map((item) => item.channel_code).filter(Boolean)))
  const statusCodes = Array.from(new Set(deliveryPlatforms.map((item) => item.status_code).filter(Boolean)))
  const commonChannel = channelCodes.length === 1
    ? deliveryPlatforms.find((item) => item.channel_code === channelCodes[0])
    : null
  const commonStatus = statusCodes.length === 1
    ? deliveryPlatforms.find((item) => item.status_code === statusCodes[0])
    : null
  const sections = {}

  SIDE_NOTE_SECTIONS.forEach((section) => {
    const note = sideNotes.get(section.type) || null
    sections[section.key] = field(section.description, buildSideNoteValue(section.type, note?.content || '', options))
    sections[section.key].updated_at = note?.updated_at || null
    sections[section.key].updated_by_name = note?.updated_by_name || ''
    sections[section.key].is_confirmed = Boolean(note?.is_confirmed)
  })
  const generatedH5Values = buildGeneratedH5Values(row)
  const generatedTrackingValues = buildGeneratedTrackingValues(row)
  const generatedOperationValues = buildGeneratedOperationValues(row)
  const generatedGooglePayPackageValues = buildGeneratedGooglePayPackageValues(row)
  if (sections.frontend?.value && typeof sections.frontend.value === 'object') {
    Object.entries(generatedH5Values).forEach(([key, value]) => {
      const storedValue = normalizeText(sections.frontend.value[key]?.value, 10000)
      sections.frontend.value[key] = field(
        key === 'prodH5Url' ? 'H5生产环境' : 'H5测试环境',
        storedValue || value,
      )
    })
    Object.entries(generatedTrackingValues).forEach(([key, value]) => {
      const storedValue = normalizeText(sections.frontend.value[key]?.value, 10000)
      sections.frontend.value[key] = field(
        key === 'prodTrackingUrl' ? '生产环境埋点地址' : '测试环境埋点地址',
        storedValue || value,
      )
    })
  }
  if (sections.operation?.value && typeof sections.operation.value === 'object') {
    Object.entries(generatedOperationValues).forEach(([key, value]) => {
      const definition = FIELD_DEFINITIONS.OPERATION.find((item) => item.name === key)
      sections.operation.value[key] = field(definition?.description || key, value)
    })
    if (sections.frontend?.value && typeof sections.frontend.value === 'object') {
      ['prodGooglePlatformAppId', 'testGooglePlatformAppId'].forEach((key) => {
        if (!sections.operation.value[key]?.value && sections.frontend.value[key]?.value) {
          sections.operation.value[key] = field(
            key === 'prodGooglePlatformAppId' ? '生产环境Google平台应用ID' : '测试环境Google平台应用ID',
            sections.frontend.value[key].value,
          )
        }
        delete sections.frontend.value[key]
      })
    }
    Object.entries(generatedGooglePayPackageValues).forEach(([key, value]) => {
      sections.operation.value[key] = field(
        key === 'prodGooglePayPackageName' ? '生产环境谷歌支付包名' : '测试环境谷歌支付包名',
        value,
      )
    })
  }
  if (sections.frontend?.value && typeof sections.frontend.value === 'object') {
    sections.frontend.value.appConsoleUrl = field(
      'APP谷歌平台发版地址',
      buildGeneratedAppConsoleUrl(row, sections.operation?.value || {}),
    )
  }

  return {
    package_id: field('矩阵包记录ID', Number(row.id)),
    package_name: field('矩阵包名', row.package_name || ''),
    appType: field('应用类型编码', Number(row.app_type || 1)),
    appTypeValue: field('应用类型值', parseJsonObject(row.app_type_extra_json).appTypeValue || ''),
    app_id: field('包ID（应用ID）', row.app_id || ''),
    domain_info: field('域名信息', row.domain_info || ''),
    delivery_platform: field('投放平台', platformCodes),
    delivery_channel: field('投放渠道', {
      code: deliveryPlatforms.length > 0 ? commonChannel?.channel_code || '' : row.delivery_channel_code || '',
      name: deliveryPlatforms.length > 0 ? commonChannel?.channel_name || '' : row.delivery_channel_name || row.delivery_channel_code || '',
    }),
    delivery_status: field('投放状态', {
      code: deliveryPlatforms.length > 0 ? commonStatus?.status_code || '' : row.delivery_status_code || '',
      name: deliveryPlatforms.length > 0 ? commonStatus?.status_name || '' : row.delivery_status_name || row.delivery_status_code || '',
    }),
    delivery_platform_overview: field('投放平台信息概览', deliveryPlatforms.map((item) => ({
      platform: field('投放平台', {
        code: item.platform_code || '',
        name: item.platform_name || item.platform_code || '',
      }),
      channel: field('投放渠道', {
        code: item.channel_code || '',
        name: item.channel_name || item.channel_code || '',
      }),
      status: field('平台状态', {
        code: item.status_code || '',
        name: item.status_name || item.status_code || '',
      }),
      updated_by_name: field('最近修改人', item.updated_by_name || ''),
      updated_at: field('最近修改时间', item.updated_at || null),
    }))),
    has_operated: field('是否运营过', Number(row.has_operated || 0) === 1),
    new_package_version: field('新包版本', row.new_package_version || ''),
    status: field('包状态', {
      code: row.status_code || '',
      name: row.status_name || row.status_code || '',
    }),
    expected_cold_ready_date: field('预计生产完成时间', row.expected_cold_ready_date || null),
    side_check_deadline_at: field('统一截止时间', row.side_check_deadline_at || null),
    owner_name: field('矩阵包负责人', row.owner_display_name || row.owner_name || ''),
    linked_demand: field('关联项目管理需求', {
      demand_id: field('需求ID', row.linked_demand_id || ''),
      demand_name: field('需求名称', row.linked_demand_name || ''),
    }),
    developer_account: field('开发者账号', {
      company_name: field('公司主体', row.developer_company_name || ''),
      company_english_name: field('主体英文名称', parseCompanyEnglishName(row.developer_company_extra_json)),
      account_name: field('开发者账号名称', row.developer_account_name || ''),
      account_id: field('开发者账号ID', row.developer_account_platform_id || ''),
      status: field('开发者账号状态', {
        code: row.developer_account_status_code || '',
        name: row.developer_account_status_name || row.developer_account_status_code || '',
      }),
    }),
    side_notes: field('各侧补充信息', sections),
    production_nodes: field('前置准备', buildProductionNodes(row, productionNodesByPackageId)),
    created_at: field('创建时间', row.created_at || null),
    updated_at: field('更新时间', row.updated_at || null),
  }
}

async function listOpenMatrixPackages(req, res) {
  if (!verifyOpenApiToken(req, res)) return undefined

  const packageName = normalizeText(req.query?.package_name, 120)
  const appId = normalizeText(req.query?.app_id, 120)
  const where = ['mp.deleted_at IS NULL']
  const params = []
  if (packageName) {
    where.push('mp.package_name = ?')
    params.push(packageName)
  }
  if (appId) {
    where.push('mp.app_id = ?')
    params.push(appId)
  }

  try {
    const [packageRows] = await pool.query(
      `SELECT
         mp.id,
         mp.package_name,
         mp.app_type,
         categoryDict.extra_json AS app_type_extra_json,
         mp.app_id,
         mp.domain_info,
         mp.contact_email,
         mp.platform,
         mp.delivery_channel_code,
         deliveryChannelDict.item_name AS delivery_channel_name,
         mp.delivery_status_code,
         deliveryStatusDict.item_name AS delivery_status_name,
         mp.has_operated,
         mp.new_package_version,
         mp.status_code,
         statusDict.item_name AS status_name,
         DATE_FORMAT(mp.expected_cold_ready_date, '%Y-%m-%d %H:%i:%s') AS expected_cold_ready_date,
         DATE_FORMAT(mp.side_check_deadline_at, '%Y-%m-%d %H:%i:%s') AS side_check_deadline_at,
         mp.owner_name,
         mp.linked_demand_id,
         linkedDemand.name AS linked_demand_name,
         COALESCE(NULLIF(ownerUser.real_name, ''), ownerUser.username) AS owner_display_name,
         COALESCE(companyDict.item_name, da.company_name) AS developer_company_name,
         companyDict.extra_json AS developer_company_extra_json,
         da.account_name AS developer_account_name,
         da.account_id AS developer_account_platform_id,
         da.status_code AS developer_account_status_code,
         accountStatusDict.item_name AS developer_account_status_name,
         DATE_FORMAT(mp.created_at, '%Y-%m-%d %H:%i:%s') AS created_at,
         DATE_FORMAT(mp.updated_at, '%Y-%m-%d %H:%i:%s') AS updated_at
       FROM matrix_packages mp
       LEFT JOIN config_dict_items categoryDict
         ON categoryDict.type_key = 'package_category'
        AND categoryDict.item_code = mp.app_type
       LEFT JOIN users ownerUser
         ON ownerUser.id = mp.owner_user_id
       LEFT JOIN work_demands linkedDemand
         ON linkedDemand.id = mp.linked_demand_id
       LEFT JOIN developer_accounts da
         ON da.id = mp.developer_account_id
        AND da.deleted_at IS NULL
       LEFT JOIN config_dict_items companyDict
         ON companyDict.type_key = 'developer_company_subject'
        AND (
          companyDict.item_code = da.company_code
          OR (da.company_code IS NULL AND companyDict.item_name = da.company_name)
        )
       LEFT JOIN config_dict_items statusDict
         ON statusDict.type_key = 'matrix_package_status'
        AND statusDict.item_code = mp.status_code
      LEFT JOIN config_dict_items deliveryStatusDict
        ON deliveryStatusDict.type_key = 'matrix_package_delivery_status'
       AND deliveryStatusDict.item_code = mp.delivery_status_code
      LEFT JOIN config_dict_items deliveryChannelDict
        ON deliveryChannelDict.type_key = 'matrix_package_delivery_channel'
       AND deliveryChannelDict.item_code = mp.delivery_channel_code
       LEFT JOIN config_dict_items accountStatusDict
         ON accountStatusDict.type_key = 'developer_account_status'
        AND accountStatusDict.item_code = da.status_code
       WHERE ${where.join(' AND ')}
       ORDER BY mp.updated_at DESC, mp.id DESC`,
      params,
    )

    const packageIds = packageRows.map((row) => Number(row.id)).filter(Boolean)
    const sideNotesByPackageId = new Map()
    const productionNodesByPackageId = new Map()
    const deliveryPlatformsByPackageId = packageIds.length > 0
      ? await MatrixPackageDeliveryPlatform.listByPackageIds(packageIds)
      : new Map()
    if (packageIds.length > 0) {
      const [noteRows] = await pool.query(
        `SELECT
           package_id,
           note_type,
           content,
           CASE
             WHEN COALESCE(TRIM(content), '') <> ''
              AND COALESCE(content, '') = COALESCE(confirmed_content, '')
             THEN 1
             ELSE 0
           END AS is_confirmed,
           COALESCE(NULLIF(updatedUser.real_name, ''), updatedUser.username) AS updated_by_name,
           DATE_FORMAT(matrix_package_side_notes.updated_at, '%Y-%m-%d %H:%i:%s') AS updated_at
         FROM matrix_package_side_notes
         LEFT JOIN users updatedUser
           ON updatedUser.id = matrix_package_side_notes.updated_by
         WHERE package_id IN (${packageIds.map(() => '?').join(', ')})`,
        packageIds,
      )

      noteRows.forEach((row) => {
        const packageId = Number(row.package_id)
        if (!sideNotesByPackageId.has(packageId)) sideNotesByPackageId.set(packageId, new Map())
        sideNotesByPackageId.get(packageId).set(String(row.note_type || '').toUpperCase(), row)
      })

      const [nodeRows] = await pool.query(
        `SELECT
           mpn.package_id,
           mpn.node_code,
           mpn.status_code,
           mpn.block_reason,
           COALESCE(NULLIF(ownerUser.real_name, ''), ownerUser.username, mpn.owner_name) AS owner_display_name,
           mpn.owner_name,
           DATE_FORMAT(mpn.expected_delivery_date, '%Y-%m-%d %H:%i:%s') AS expected_delivery_date,
           COALESCE(NULLIF(startedUser.real_name, ''), startedUser.username) AS started_by_name,
           DATE_FORMAT(mpn.started_at, '%Y-%m-%d %H:%i:%s') AS started_at,
           COALESCE(NULLIF(completedUser.real_name, ''), completedUser.username) AS completed_by_name,
           DATE_FORMAT(mpn.completed_at, '%Y-%m-%d %H:%i:%s') AS completed_at,
           COALESCE(NULLIF(updatedUser.real_name, ''), updatedUser.username) AS updated_by_name,
           DATE_FORMAT(mpn.updated_at, '%Y-%m-%d %H:%i:%s') AS updated_at
         FROM matrix_package_production_nodes mpn
         LEFT JOIN users ownerUser
           ON ownerUser.id = mpn.owner_user_id
         LEFT JOIN users startedUser
           ON startedUser.id = mpn.started_by
         LEFT JOIN users completedUser
           ON completedUser.id = mpn.completed_by
         LEFT JOIN users updatedUser
           ON updatedUser.id = mpn.updated_by
         WHERE mpn.package_id IN (${packageIds.map(() => '?').join(', ')})`,
        packageIds,
      )

      nodeRows.forEach((row) => {
        const packageId = Number(row.package_id)
        if (!productionNodesByPackageId.has(packageId)) productionNodesByPackageId.set(packageId, new Map())
        productionNodesByPackageId.get(packageId).set(String(row.node_code || '').toUpperCase(), row)
      })
    }

    const ossConfig = getOssConfigFromEnv()
    const expireSeconds = Math.max(60, Number(process.env.MATRIX_PACKAGE_OPEN_API_SIGN_EXPIRE_SECONDS || process.env.MATRIX_PACKAGE_SIDE_NOTE_SIGN_EXPIRE_SECONDS || 300))
    const data = packageRows.map((row) => buildPackageResponse(row, sideNotesByPackageId, productionNodesByPackageId, {
      ossConfig,
      expireSeconds,
      deliveryPlatformsByPackageId,
    }))

    return res.json({
      success: true,
      data,
      total: data.length,
    })
  } catch (error) {
    console.error('开放接口获取矩阵包配置失败:', error)
    return res.status(500).json({ success: false, message: '获取矩阵包配置失败' })
  }
}

async function getOpenMatrixPackageUploadPolicy(req, res) {
  if (!verifyOpenApiToken(req, res)) return undefined

  const section = normalizeOpenSection(req.body?.section || req.query?.section)
  const fieldName = normalizeText(req.body?.field || req.body?.field_name || req.query?.field || req.query?.field_name, 80)
  const fileName = normalizeText(req.body?.file_name || req.body?.filename || req.query?.file_name || req.query?.filename, 255)

  if (section !== 'FRONTEND') {
    return res.status(400).json({ success: false, message: 'section 目前仅支持 frontend' })
  }
  if (!OPEN_FRONTEND_FILE_FIELDS.has(fieldName)) {
    return res.status(400).json({ success: false, message: `field 目前仅支持 ${Array.from(OPEN_FRONTEND_FILE_FIELDS).join(' / ')}` })
  }
  if (!fileName) {
    return res.status(400).json({ success: false, message: 'file_name 不能为空' })
  }
  if (!/\.json$/i.test(fileName)) {
    return res.status(400).json({ success: false, message: '当前文件字段仅支持 .json 文件' })
  }

  try {
    const matchedPackage = await resolveOpenMatrixPackageByMatch(req, res)
    if (!matchedPackage) return undefined

    const policyResult = buildMatrixPackageSideNotePolicyPayload({
      packageId: Number(matchedPackage.id),
      noteType: section,
      fieldName,
      fileName,
      fileSize: req.body?.file_size || req.body?.size || req.query?.file_size || req.query?.size,
    })
    if (!policyResult.ok) {
      return res.status(policyResult.status || 400).json({
        success: false,
        message: policyResult.message || '获取上传凭证失败',
      })
    }

    return res.json({
      success: true,
      message: '上传凭证已生成',
      data: {
        package_id: Number(matchedPackage.id),
        package_name: matchedPackage.package_name || '',
        section: 'frontend',
        field: fieldName,
        upload: policyResult.data,
      },
    })
  } catch (error) {
    console.error('开放接口生成矩阵包上传凭证失败:', {
      section,
      field: fieldName,
      file_name: fileName,
      message: error?.message || error,
    })
    return res.status(error?.statusCode || 500).json({ success: false, message: error?.message || '生成上传凭证失败' })
  }
}

async function updateOpenMatrixPackageFields(req, res) {
  if (!verifyOpenApiToken(req, res)) return undefined

  try {
    const matchedPackage = await resolveOpenMatrixPackageByMatch(req, res)
    if (!matchedPackage) return undefined

    const sections = req.body?.sections && typeof req.body.sections === 'object' && !Array.isArray(req.body.sections)
      ? req.body.sections
      : {}
    const frontendFields = sections.frontend || req.body?.frontend || null
    const operationFields = sections.operation || req.body?.operation || null
    const advertisingFields = sections.advertising || req.body?.advertising || null
    const directVersionFields = req.body?.fields && typeof req.body.fields === 'object' && !Array.isArray(req.body.fields)
      && (Object.prototype.hasOwnProperty.call(req.body.fields, 'version_number') || Object.prototype.hasOwnProperty.call(req.body.fields, 'version_info'))
      ? req.body.fields
      : null
    const versionFields = directVersionFields || req.body?.fields?.version || req.body?.version || null
    if (!frontendFields && !operationFields && !advertisingFields && !versionFields) {
      return res.status(400).json({ success: false, message: '请提供 sections.frontend、sections.operation、sections.advertising 或 fields.version 写入内容' })
    }

    const packageId = Number(matchedPackage.id)
    const normalizedFrontendFields = frontendFields ? normalizeOpenFrontendFields(frontendFields, packageId) : {}
    const normalizedOperationFields = operationFields ? normalizeOpenOperationFields(operationFields) : {}
    const normalizedAdvertisingFields = advertisingFields ? normalizeOpenAdvertisingFields(advertisingFields) : {}
    const normalizedVersionFields = versionFields ? normalizeOpenVersionFields(versionFields) : {}
    if (normalizedVersionFields.version_number && !Object.prototype.hasOwnProperty.call(normalizedVersionFields, 'version_info')) {
      normalizedVersionFields.version_info = ''
    }
    if (Object.prototype.hasOwnProperty.call(normalizedVersionFields, 'version_info') && !normalizedVersionFields.version_number) {
      return res.status(400).json({ success: false, message: '写入版本信息时 version_number 不能为空' })
    }
    const updateJobs = [
      { section: 'frontend', noteType: 'FRONTEND', fields: normalizedFrontendFields },
      { section: 'operation', noteType: 'OPERATION', fields: normalizedOperationFields },
      { section: 'advertising', noteType: 'ADVERTISING', fields: normalizedAdvertisingFields },
    ].filter((item) => Object.keys(item.fields).length > 0)
    if (updateJobs.length === 0 && !normalizedVersionFields.version_number) {
      return res.status(400).json({ success: false, message: '至少需要提供一个允许写入的字段' })
    }

    const updatedSections = []
    for (const job of updateJobs) {
      const updatedAt = await mergeOpenSideNoteContent({
        packageId,
        noteType: job.noteType,
        fields: job.fields,
      })
      updatedSections.push({
        section: job.section,
        updated_fields: Object.keys(job.fields),
        updated_at: updatedAt,
      })
    }

    let versionRecord = null
    if (normalizedVersionFields.version_number) {
      versionRecord = await MatrixPackageVersion.upsert({
        matrixPackageId: packageId,
        versionNumber: normalizedVersionFields.version_number,
        versionInfo: normalizedVersionFields.version_info,
      })
    }

    console.info('开放接口保存矩阵包补充信息成功', {
      package_id: packageId,
      sections: updatedSections,
    })

    return res.json({
      success: true,
      message: '保存成功',
      data: {
        package_id: packageId,
        package_name: matchedPackage.package_name || '',
        sections: updatedSections,
        version: versionRecord,
      },
    })
  } catch (error) {
    console.error('开放接口保存矩阵包字段失败:', {
      message: error?.message || error,
    })
    return res.status(error?.statusCode || 500).json({ success: false, message: error?.message || '保存矩阵包字段失败' })
  }
}

async function updateGooglePayCertificateContent(req, res) {
  if (!verifyOpenApiToken(req, res)) return undefined

  const domain = normalizeDomainForMatch(req.body?.domain || req.query?.domain)
  const env = normalizeText(req.body?.env || req.query?.env, 20).toLowerCase()
  const rawContent = req.body?.content ?? req.body?.Content ?? req.body?.CONTENT
  const content = typeof rawContent === 'string' ? rawContent.slice(0, 500000) : String(rawContent ?? '').slice(0, 500000)

  if (!domain) {
    return res.status(400).json({ success: false, message: 'domain 不能为空' })
  }
  if (!['prod', 'test'].includes(env)) {
    return res.status(400).json({ success: false, message: 'env 仅支持 prod / test' })
  }
  if (!String(content || '').trim()) {
    return res.status(400).json({ success: false, message: 'content 不能为空' })
  }

  const fieldName = env === 'prod' ? 'prodGooglePayCertificateContent' : 'testGooglePayCertificateContent'

  try {
    const [packageRows] = await pool.query(
      `SELECT id, package_name, domain_info
       FROM matrix_packages
       WHERE deleted_at IS NULL
         AND COALESCE(TRIM(domain_info), '') <> ''`,
    )
    const matchedPackages = (packageRows || []).filter((row) => extractDomainCandidates(row.domain_info).includes(domain))
    if (matchedPackages.length === 0) {
      return res.status(404).json({ success: false, message: '未找到匹配域名的矩阵包' })
    }
    if (matchedPackages.length > 1) {
      return res.status(409).json({
        success: false,
        message: '域名匹配到多个矩阵包，请检查域名配置',
        data: matchedPackages.map((row) => ({
          package_id: Number(row.id),
          package_name: row.package_name || '',
          domain_info: row.domain_info || '',
        })),
      })
    }

    const matchedPackage = matchedPackages[0]
    const packageId = Number(matchedPackage.id)
    const [noteRows] = await pool.query(
      `SELECT content
       FROM matrix_package_side_notes
       WHERE package_id = ? AND note_type = 'DEVOPS'
       LIMIT 1`,
      [packageId],
    )
    const currentContent = parseJsonObject(noteRows?.[0]?.content)
    const nextContent = {
      ...currentContent,
      [fieldName]: content,
    }
    const serializedContent = JSON.stringify(nextContent)

    await pool.query(
      `INSERT INTO matrix_package_side_notes
       (package_id, note_type, content, created_by, updated_by)
       VALUES (?, 'DEVOPS', ?, NULL, NULL)
       ON DUPLICATE KEY UPDATE
        content = VALUES(content),
        updated_by = VALUES(updated_by),
        updated_at = CURRENT_TIMESTAMP`,
      [packageId, serializedContent],
    )

    const [[updatedRow]] = await pool.query(
      `SELECT DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') AS updated_at
       FROM matrix_package_side_notes
       WHERE package_id = ? AND note_type = 'DEVOPS'
       LIMIT 1`,
      [packageId],
    )

    console.info('开放接口保存谷歌支付证书内容成功', {
      package_id: packageId,
      env,
      field: fieldName,
      content_length: content.length,
    })

    return res.json({
      success: true,
      message: '保存成功',
      data: {
        package_id: packageId,
        package_name: matchedPackage.package_name || '',
        domain,
        env,
        field: fieldName,
        updated_at: updatedRow?.updated_at || null,
      },
    })
  } catch (error) {
    console.error('开放接口保存谷歌支付证书内容失败:', {
      domain,
      env,
      content_length: content.length,
      message: error?.message || error,
    })
    return res.status(500).json({ success: false, message: '保存谷歌支付证书内容失败' })
  }
}

module.exports = {
  listOpenMatrixPackages,
  getOpenMatrixPackageUploadPolicy,
  updateOpenMatrixPackageFields,
  updateGooglePayCertificateContent,
}
