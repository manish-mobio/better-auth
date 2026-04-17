const { Module } = require('@nestjs/common');
const { UserController } = require('./user.controller');

@Module({
  controllers: [UserController],
})
class UserModule {}

module.exports = { UserModule };

