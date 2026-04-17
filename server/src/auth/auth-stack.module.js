const { Global, Module } = require('@nestjs/common');
const { AuthStackProvider } = require('./auth-stack.provider');

@Global()
@Module({
  providers: [AuthStackProvider],
  exports: [AuthStackProvider],
})
class AuthStackModule {}

module.exports = { AuthStackModule };

