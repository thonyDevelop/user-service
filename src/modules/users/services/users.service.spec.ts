import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { UsersService } from './users.service';
import { UserRepository } from '../repositories/user.repository';
import { User } from '../entities/user.entity';

jest.mock('bcrypt');

describe('UsersService', () => {
  let service: UsersService;
  let repository: jest.Mocked<UserRepository>;

  const mockUser: User = {
    id: 'user-uuid',
    email: 'test@ejemplo.com',
    passwordHash: 'hash-encriptado',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const mockRepository = {
      createAndSave: jest.fn().mockResolvedValue(mockUser),
      findById: jest.fn(),
      findByEmail: jest.fn(),
    };

    (bcrypt.hash as jest.Mock).mockResolvedValue('hash-encriptado');

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: UserRepository, useValue: mockRepository },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    repository = module.get(UserRepository) as jest.Mocked<UserRepository>;
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('hashea la contraseña y crea el usuario en el repositorio', async () => {
      const dto = { email: 'nuevo@ejemplo.com', password: 'miPassword123' };

      const resultado = await service.create(dto);

      expect(bcrypt.hash).toHaveBeenCalledWith(dto.password, 10);
      expect(repository.createAndSave).toHaveBeenCalledWith({
        email: dto.email,
        passwordHash: 'hash-encriptado',
      });
      expect(resultado).toEqual(mockUser);
    });
  });

  describe('findById', () => {
    it('devuelve el usuario cuando existe', async () => {
      repository.findById.mockResolvedValue(mockUser);

      const resultado = await service.findById('user-uuid');

      expect(repository.findById).toHaveBeenCalledWith('user-uuid');
      expect(resultado).toEqual(mockUser);
    });

    it('devuelve null cuando el usuario no existe', async () => {
      repository.findById.mockResolvedValue(null);

      const resultado = await service.findById('id-inexistente');

      expect(resultado).toBeNull();
    });
  });

  describe('findByEmail', () => {
    it('devuelve el usuario cuando existe', async () => {
      repository.findByEmail.mockResolvedValue(mockUser);

      const resultado = await service.findByEmail('test@ejemplo.com');

      expect(repository.findByEmail).toHaveBeenCalledWith('test@ejemplo.com');
      expect(resultado).toEqual(mockUser);
    });

    it('devuelve null cuando el usuario no existe', async () => {
      repository.findByEmail.mockResolvedValue(null);

      const resultado = await service.findByEmail('noexiste@ejemplo.com');

      expect(resultado).toBeNull();
    });
  });
});
