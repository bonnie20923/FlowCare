const mongoose = require('mongoose');
const { getLocalModel } = require('../../database/localdb');

function createModelProxy(modelName, collectionName) {
  const target = function(data) {
    const isConnected = mongoose.connection.readyState === 1;
    if (isConnected) {
      const RealModel = mongoose.model(modelName);
      return new RealModel(data);
    } else {
      const MockConstructor = getLocalModel(collectionName);
      return new MockConstructor(data);
    }
  };

  return new Proxy(target, {
    construct(target, args) {
      const isConnected = mongoose.connection.readyState === 1;
      if (isConnected) {
        const RealModel = mongoose.model(modelName);
        return Reflect.construct(RealModel, args);
      } else {
        const MockConstructor = getLocalModel(collectionName);
        return Reflect.construct(MockConstructor, args);
      }
    },
    get(target, prop) {
      const isConnected = mongoose.connection.readyState === 1;
      if (isConnected) {
        const RealModel = mongoose.model(modelName);
        const value = RealModel[prop];
        return typeof value === 'function' ? value.bind(RealModel) : value;
      } else {
        const MockConstructor = getLocalModel(collectionName);
        const value = MockConstructor[prop];
        return typeof value === 'function' ? value.bind(MockConstructor) : value;
      }
    }
  });
}

module.exports = {
  createModelProxy
};
