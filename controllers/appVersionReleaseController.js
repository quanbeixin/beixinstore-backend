const AppVersionRelease = require('../models/AppVersionRelease')
const AppReleaseDemandCoverage = require('../models/AppReleaseDemandCoverage')
const AppVersionReleaseNotificationService = require('../services/appVersionReleaseNotificationService')

function handleError(res, error, fallbackMessage) {
  const statusCode = Number(error?.statusCode || 500)
  if (statusCode >= 500) {
    console.error(fallbackMessage, error)
  }
  const response = {
    success: false,
    message: error?.message || fallbackMessage,
  }
  if (Array.isArray(error?.conflicts)) {
    response.conflicts = error.conflicts
  }
  return res.status(statusCode).json(response)
}

async function listAppVersionReleases(req, res) {
  try {
    const data = await AppVersionRelease.list(req.query || {})
    return res.json({ success: true, data })
  } catch (error) {
    return handleError(res, error, '获取APP版本发布列表失败')
  }
}

async function listAppReleaseDemandCoverage(req, res) {
  try {
    const data = await AppReleaseDemandCoverage.list(req.query || {})
    return res.json({ success: true, data })
  } catch (error) {
    return handleError(res, error, '获取APP发版需求覆盖范围失败')
  }
}

async function listAppReleaseOperatingApps(req, res) {
  try {
    const data = await AppReleaseDemandCoverage.listOperatingApps()
    return res.json({ success: true, data })
  } catch (error) {
    return handleError(res, error, '获取计划运营 APP 失败')
  }
}

async function saveAppReleaseOperatingApps(req, res) {
  try {
    const data = await AppReleaseDemandCoverage.saveOperatingApps(req.params.id, req.body?.matrix_package_ids)
    return res.json({ success: true, message: '计划运营 APP 已保存', data })
  } catch (error) {
    return handleError(res, error, '保存计划运营 APP 失败')
  }
}

async function listGroupedAppVersionReleases(req, res) {
  try {
    const data = await AppVersionRelease.listGrouped(req.query || {})
    return res.json({ success: true, data })
  } catch (error) {
    return handleError(res, error, '获取APP版本发布分组列表失败')
  }
}

async function listAppVersionReleaseSyncTargets(req, res) {
  try {
    const data = await AppVersionRelease.listSyncTargets(req.params.id)
    return res.json({ success: true, data })
  } catch (error) {
    return handleError(res, error, '获取可同步发版申请失败')
  }
}

async function getAppVersionReleaseVersionInfo(req, res) {
  try {
    const data = await AppVersionRelease.getVersionInfoByReleaseId(req.params.id)
    if (!data) {
      return res.status(404).json({ success: false, message: '该发版记录暂无匹配的版本信息' })
    }
    return res.json({ success: true, data })
  } catch (error) {
    return handleError(res, error, '获取发版版本信息失败')
  }
}

async function mergeAppVersionRelease(req, res) {
  try {
    const beforeRelease = await AppVersionRelease.getById(req.params.id)
    const data = await AppVersionRelease.mergeToTargetRelease(
      req.params.id,
      req.body?.target_release_id,
      req.user?.id,
      {
        sync_previous_release_info: req.body?.sync_previous_release_info !== false,
      },
    )
    if (!data) {
      return res.status(404).json({ success: false, message: 'APP发版记录不存在' })
    }
    try {
      await AppVersionReleaseNotificationService.notifyApplicantStatusChanged({
        beforeRelease,
        afterRelease: data,
      })
    } catch (notifyError) {
      console.error('发送APP版本发布状态通知失败', notifyError)
    }
    return res.json({ success: true, message: 'APP发版记录已同步', data })
  } catch (error) {
    return handleError(res, error, '同步APP发版记录失败')
  }
}

async function updateAppVersionReleaseRegression(req, res) {
  try {
    const result = await AppVersionRelease.updateRegressionStatus(req.params.id, req.body?.regression_status, req.user.id)
    if (!result) return res.status(404).json({ success: false, message: 'APP发版记录不存在' })
    let notificationFailed = false
    if (result.changed) {
      try {
        const notification = await AppVersionReleaseNotificationService.notifyRegressionStatusChanged(result)
        notificationFailed = notification?.success === false || notification?.partial_failed === true || notification?.reason === 'NO_REGRESSION_NOTIFICATION_TARGETS'
      } catch (error) {
        console.error('发送回归进度通知失败', error)
        notificationFailed = true
      }
    }
    return res.json({ success: true, data: result.afterRelease, notification_failed: notificationFailed })
  } catch (error) {
    return handleError(res, error, '更新回归进度失败')
  }
}

async function updateAppVersionRelease(req, res) {
  try {
    const beforeRelease = await AppVersionRelease.getById(req.params.id)
    const data = await AppVersionRelease.update(req.params.id, req.body || {}, req.user?.id)
    if (!data) {
      return res.status(404).json({ success: false, message: 'APP发版记录不存在' })
    }
    try {
      await AppVersionReleaseNotificationService.notifyApplicantStatusChanged({
        beforeRelease,
        afterRelease: data,
      })
    } catch (notifyError) {
      console.error('发送APP版本发布状态通知失败', notifyError)
    }
    return res.json({ success: true, message: 'APP发版记录已更新', data })
  } catch (error) {
    return handleError(res, error, '更新APP发版记录失败')
  }
}

async function createAppVersionReleaseApplications(req, res) {
  try {
    const data = await AppVersionRelease.createApplications(req.body || {}, req.user?.id)
    try {
      await AppVersionReleaseNotificationService.notifyApplicationCreated(data)
    } catch (notifyError) {
      console.error('发送APP版本发布申请通知失败', notifyError)
    }
    return res.status(201).json({
      success: true,
      message: `已创建 ${data.length} 条版本发布申请`,
      data,
    })
  } catch (error) {
    return handleError(res, error, '创建版本发布申请失败')
  }
}

async function deleteAppVersionRelease(req, res) {
  try {
    const affected = await AppVersionRelease.softDelete(req.params.id, req.user?.id)
    if (!affected) {
      return res.status(404).json({ success: false, message: 'APP发版记录不存在' })
    }
    return res.json({ success: true, message: 'APP发版记录已删除' })
  } catch (error) {
    return handleError(res, error, '删除APP发版记录失败')
  }
}

module.exports = {
  updateAppVersionReleaseRegression,
  createAppVersionReleaseApplications,
  listAppReleaseDemandCoverage,
  listAppReleaseOperatingApps,
  saveAppReleaseOperatingApps,
  listAppVersionReleaseSyncTargets,
  getAppVersionReleaseVersionInfo,
  listGroupedAppVersionReleases,
  listAppVersionReleases,
  mergeAppVersionRelease,
  updateAppVersionRelease,
  deleteAppVersionRelease,
}
