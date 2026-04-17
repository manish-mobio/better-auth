const { Module } = require('@nestjs/common');
const { ConfigModule } = require('@nestjs/config');
const { AuthModule: NestBetterAuthModule } = require('@thallesp/nestjs-better-auth');

const { AuthStackModule } = require('./auth/auth-stack.module');
const { AuthStackProvider } = require('./auth/auth-stack.provider');
const { UserModule } = require('./modules/user/user.module');

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['../.env', '.env'],
    }),
    AuthStackModule,
    NestBetterAuthModule.forRootAsync({
      useFactory: async (stackProvider) => {
        const stack = await stackProvider.get();
        return { auth: stack.auth };
      },
      inject: [AuthStackProvider],
    }),
    UserModule,
  ],
})
class AppModule {}

module.exports = { AppModule };
