const express = require('express')
const authMiddleware = require('../middleware/auth')
const {
  updateAppVersionReleaseRegression,
  createAppVersionReleaseApplications,
  deleteAppVersionRelease,
  listAppVersionReleaseSyncTargets,
  listAppReleaseDemandCoverage,
  listAppReleaseOperatingApps,
  getAppVersionReleaseVersionInfo,
  listGroupedAppVersionReleases,
  listAppVersionReleases,
  mergeAppVersionRelease,
  updateAppVersionRelease,
  saveAppReleaseOperatingApps,
} = require('../controllers/appVersionReleaseController')

const router = express.Router()
const APP_RELEASE_MANAGER_ROLE_KEYS = new Set([
  'APP_RELEASE_MANAGER',
  'RELEASE_MANAGER',
  'APP_VERSION_RELEASE_MANAGER',
])

function requireAppReleaseManager(req, res, next) {
  if (req.userAccess?.is_super_admin) return next()
  const roleKeys = Array.isArray(req.userAccess?.role_keys) ? req.userAccess.role_keys : []
  const allowed = roleKeys.some((roleKey) => APP_RELEASE_MANAGER_ROLE_KEYS.has(String(roleKey || '').trim().toUpperCase()))
  if (!allowed) {
    return res.status(403).json({
      success: false,
      message: '仅超级管理员或发版管理员可执行该操作',
    })
  }
  return next()
}

function requireRegressionManager(req, res, next) {
  if (req.userAccess?.is_super_admin) return next()
  const keys = req.userAccess?.role_keys || []
  const names = req.userAccess?.role_names || []
  if (keys.some((key) => String(key).toUpperCase() === 'APP_VERSION_REGRESSION_MANAGER') || names.some((name) => String(name).trim().toLowerCase() === 'app版本回归管理员')) return next()
  return res.status(403).json({ success: false, message: '仅超级管理员或 App版本回归管理员可修改回归进度' })
}

router.use(authMiddleware)

router.get('/', authMiddleware.requirePermission('demand.view'), listAppVersionReleases)
router.get('/demand-coverage', authMiddleware.requirePermission('demand.view'), listAppReleaseDemandCoverage)
router.get('/demand-coverage/operating-apps', authMiddleware.requirePermission('demand.view'), listAppReleaseOperatingApps)
router.put('/demand-coverage/:id/operating-apps', authMiddleware.requirePermission('demand.manage'), saveAppReleaseOperatingApps)
router.get('/grouped', authMiddleware.requirePermission('demand.view'), listGroupedAppVersionReleases)
router.get('/:id/sync-targets', authMiddleware.requirePermission('demand.manage'), requireAppReleaseManager, listAppVersionReleaseSyncTargets)
router.get('/:id/version-info', authMiddleware.requirePermission('demand.view'), getAppVersionReleaseVersionInfo)
router.post('/applications', authMiddleware.requirePermission('demand.manage'), createAppVersionReleaseApplications)
router.post('/:id/merge-to', authMiddleware.requirePermission('demand.manage'), requireAppReleaseManager, mergeAppVersionRelease)
router.put('/:id/regression', requireRegressionManager, updateAppVersionReleaseRegression)
router.put('/:id', authMiddleware.requirePermission('demand.manage'), requireAppReleaseManager, updateAppVersionRelease)
router.delete('/:id', authMiddleware.requirePermission('demand.manage'), requireAppReleaseManager, deleteAppVersionRelease)

module.exports = router
