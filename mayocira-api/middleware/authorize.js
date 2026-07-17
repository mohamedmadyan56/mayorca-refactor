const ApiError = require('../utils/ApiError');

const authorize = (feature, action) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized());
    }

    if (req.user.role === 'admin') {
      return next();
    }

    if (req.user.role === 'employee') {
      const hasPermission = req.user.permissions?.[feature]?.[action] === true;
      if (hasPermission) {
        return next();
      }
      const featureNames = {
        reports: 'Reports',
        manifest: 'Manifest',
        contracts: 'Contracts',
        delegates: 'Delegates',
        delegateProfile: 'Delegate Profile',
        flightRoutes: 'Flight Routes',
        pilgrims: 'Pilgrims',
        hajj: 'Hajj',
        documents: 'Documents',
      };
      const actionNames = {
        export: 'export',
        print: 'print',
        download: 'download',
        upload: 'upload',
      };
      const featureName = featureNames[feature] || feature;
      const actionName = actionNames[action] || action;
      return next(ApiError.forbidden(`You do not have permission to ${actionName} ${featureName}`));
    }

    return next(ApiError.forbidden());
  };
};

module.exports = authorize;
