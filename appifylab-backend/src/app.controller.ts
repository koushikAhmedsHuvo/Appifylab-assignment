import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getRoot() {
    return {
      message: 'ApplifyLab backend is running.',
      docs: '/api-docs',
    };
  }

  @Get('a')
  getDefaultAlias() {
    return {
      message: 'ApplifyLab backend is running.',
      docs: '/api-docs',
    };
  }
}
