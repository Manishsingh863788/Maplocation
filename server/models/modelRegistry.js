import mongoose from 'mongoose';

// In-memory data store for simulated DB mode
const globalMockStore = {
  User: [],
  Property: [],
  Review: [],
  Message: [],
  Appointment: [],
  Blog: [],
  Course: []
};

// Mock Query builder to support Mongoose-like chaining
class MockQuery {
  constructor(result) {
    this.result = result;
  }
  populate(path) {
    // In mock mode, we can resolve simple mock relations on the fly if needed
    // E.g., owner (User) or propertyId (Property)
    if (Array.isArray(this.result)) {
      this.result.forEach(item => this._resolveRelations(item, path));
    } else if (this.result) {
      this._resolveRelations(this.result, path);
    }
    return this;
  }
  _resolveRelations(item, path) {
    if (!path) return;
    const paths = Array.isArray(path) ? path : [path];
    paths.forEach(p => {
      // Simple mock relation resolver
      if (p === 'owner' && typeof item.owner === 'string') {
        const found = globalMockStore.User.find(u => u._id === item.owner);
        if (found) item.owner = { ...found, password: '' };
      }
      if (p === 'propertyId' && typeof item.propertyId === 'string') {
        const found = globalMockStore.Property.find(pr => pr._id === item.propertyId);
        if (found) item.propertyId = found;
      }
      if (p === 'buyerId' && typeof item.buyerId === 'string') {
        const found = globalMockStore.User.find(u => u._id === item.buyerId);
        if (found) item.buyerId = found;
      }
    });
  }
  sort(sortObj) {
    if (Array.isArray(this.result) && sortObj) {
      const keys = Object.keys(sortObj);
      this.result.sort((a, b) => {
        for (const key of keys) {
          const dir = sortObj[key] === -1 || sortObj[key] === 'desc' ? -1 : 1;
          if (a[key] < b[key]) return -1 * dir;
          if (a[key] > b[key]) return 1 * dir;
        }
        return 0;
      });
    }
    return this;
  }
  limit(n) {
    if (Array.isArray(this.result)) {
      this.result = this.result.slice(0, n);
    }
    return this;
  }
  select() { return this; }
  exec() { return Promise.resolve(this.result); }
  then(onResolve, onReject) {
    return Promise.resolve(this.result).then(onResolve, onReject);
  }
}

// Mock Model implementing Mongoose CRUD methods
class MockModel {
  constructor(modelName, store) {
    this.modelName = modelName;
    this.data = store;
  }

  generateId() {
    return Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
  }

  createInstance(fields) {
    const self = this;
    const instance = {
      _id: fields._id || this.generateId(),
      createdAt: new Date(),
      ...fields,
      save() {
        const index = self.data.findIndex(item => item._id === this._id);
        if (index > -1) {
          self.data[index] = this;
        } else {
          self.data.push(this);
        }
        return Promise.resolve(this);
      }
    };
    return instance;
  }

  find(query = {}) {
    let filtered = [...this.data];
    if (query && Object.keys(query).length > 0) {
      filtered = filtered.filter(item => {
        for (const key in query) {
          const queryVal = query[key];
          if (queryVal instanceof RegExp) {
            if (!queryVal.test(item[key] || '')) return false;
          } else if (typeof queryVal === 'object' && queryVal !== null) {
            // handle mongo operators: $gte, $lte, $in, $or
            for (const op in queryVal) {
              const opVal = queryVal[op];
              if (op === '$gte' && !(item[key] >= opVal)) return false;
              if (op === '$lte' && !(item[key] <= opVal)) return false;
              if (op === '$in') {
                if (!Array.isArray(opVal) || !opVal.includes(item[key])) return false;
              }
              if (op === '$or') {
                // simple OR inside object
                const matched = opVal.some(condition => {
                  const cKey = Object.keys(condition)[0];
                  return item[cKey] === condition[cKey];
                });
                if (!matched) return false;
              }
            }
          } else if (item[key] !== queryVal) {
            return false;
          }
        }
        return true;
      });
    }
    return new MockQuery(filtered);
  }

  findOne(query = {}) {
    const list = this.find(query).result;
    return new MockQuery(list.length > 0 ? list[0] : null);
  }

  findById(id) {
    const item = this.data.find(item => item._id === id);
    return new MockQuery(item || null);
  }

  create(fields) {
    if (Array.isArray(fields)) {
      const created = fields.map(f => {
        const inst = this.createInstance(f);
        this.data.push(inst);
        return inst;
      });
      return Promise.resolve(created);
    }
    const inst = this.createInstance(fields);
    this.data.push(inst);
    return Promise.resolve(inst);
  }

  findByIdAndUpdate(id, update, options = {}) {
    const index = this.data.findIndex(item => item._id === id);
    if (index === -1) return new MockQuery(null);
    
    const current = this.data[index];
    let updated = { ...current, ...update };
    if (update.$set) {
      updated = { ...updated, ...update.$set };
    }
    this.data[index] = updated;
    return new MockQuery(updated);
  }

  findByIdAndDelete(id) {
    const index = this.data.findIndex(item => item._id === id);
    if (index === -1) return new MockQuery(null);
    const deleted = this.data.splice(index, 1)[0];
    return new MockQuery(deleted);
  }

  countDocuments(query = {}) {
    const list = this.find(query).result;
    return Promise.resolve(list.length);
  }
}

// Global flag for mock mode
export const isMockDB = !process.env.MONGODB_URI;

export function getModel(modelName, schemaDefinition) {
  if (!isMockDB) {
    // Return real Mongoose model
    const schema = new mongoose.Schema(schemaDefinition, { timestamps: true });
    // Prevent compiling model twice if express reloads
    return mongoose.models[modelName] || mongoose.model(modelName, schema);
  } else {
    // Return mock model wrapped in a constructor-like function
    const store = globalMockStore[modelName] || [];
    const mockModelInstance = new MockModel(modelName, store);
    
    function MockModelConstructor(fields) {
      return mockModelInstance.createInstance(fields);
    }
    
    // Copy all methods from mockModelInstance to MockModelConstructor
    const methods = Object.getOwnPropertyNames(MockModel.prototype);
    methods.forEach(method => {
      if (method !== 'constructor') {
        MockModelConstructor[method] = mockModelInstance[method].bind(mockModelInstance);
      }
    });
    
    // Also expose the internal store for debugging or seeding
    MockModelConstructor.mockStore = store;
    
    return MockModelConstructor;
  }
}

export function connectDatabase() {
  if (isMockDB) {
    console.log('⚠️  No MONGODB_URI found. Utilizing In-Memory Database Simulation.');
    return Promise.resolve(true);
  } else {
    console.log('🔌 Connecting to MongoDB...');
    return mongoose.connect(process.env.MONGODB_URI)
      .then(() => console.log('✅ MongoDB connected successfully.'))
      .catch(err => {
        console.error('❌ MongoDB connection error, falling back to In-Memory DB:', err.message);
        process.env.MONGODB_URI = ''; // Set to mock mode
        return true;
      });
  }
}
