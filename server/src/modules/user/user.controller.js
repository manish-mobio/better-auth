const { Controller, Get } = require('@nestjs/common');
const { Session } = require('@thallesp/nestjs-better-auth');

@Controller('users')
class UserController {
  @Get('me')
  getMe(@Session() session) {
    return { user: session.user };
  }
}

module.exports = { UserController };

