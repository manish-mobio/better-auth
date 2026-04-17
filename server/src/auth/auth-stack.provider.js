const { Injectable } = require('@nestjs/common');

const { createAuthStack } = require('./better-auth.factory');

@Injectable()
class AuthStackProvider {
  constructor() {
    this.stack = undefined;
  }

  async get() {
    if (this.stack) return this.stack;
    this.stack = await createAuthStack();
    return this.stack;
  }

  async onModuleDestroy() {
    const stack = this.stack;
    if (!stack) return;
    if (stack.mongoClient) {
      await stack.mongoClient.close();
    }
  }
}

module.exports = { AuthStackProvider };
