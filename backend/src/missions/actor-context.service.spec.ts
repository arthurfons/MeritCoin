import { Role } from '../auth/roles.enum';
import { ActorContextService } from './actor-context.service';

describe('ActorContextService', () => {
  const prisma = {
    schoolProfile: { findUnique: jest.fn() },
    teacherProfile: { findUnique: jest.fn() },
    institution: { findFirst: jest.fn() },
  };
  const service = new ActorContextService(prisma as never);

  it('resolve professor com turmas', async () => {
    prisma.teacherProfile.findUnique.mockResolvedValue({
      id: 't1',
      institutionId: 'i1',
      classes: [{ classId: 'c1' }, { classId: 'c2' }],
    });
    await expect(
      service.resolve({ sub: 'u1', role: Role.PROFESSOR } as never),
    ).resolves.toEqual({
      institutionId: 'i1',
      teacherId: 't1',
      classIds: ['c1', 'c2'],
    });
  });

  it('resolve aluno sem contexto', async () => {
    await expect(
      service.resolve({ sub: 'u1', role: Role.ALUNO } as never),
    ).resolves.toEqual({ classIds: [] });
  });
});
