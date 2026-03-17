import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';
import { UsersService } from '../services/users.service';
import { CreateUserDto } from '../dto/create-user.dto';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Crear usuario' })
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Get('by-email')
  @ApiOperation({ summary: 'Obtener usuario por email (uso interno auth)' })
  @ApiQuery({ name: 'email', example: 'user@example.com' })
  async findOneByEmail(@Query('email') email: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) return null;
    // Incluye passwordHash solo para auth-service; otros endpoints excluyen este campo
    return {
      id: user.id,
      email: user.email,
      passwordHash: user.passwordHash,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener usuario por ID' })
  @ApiParam({ name: 'id', description: 'UUID del usuario' })
  findOneById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.usersService.findById(id);
  }
}