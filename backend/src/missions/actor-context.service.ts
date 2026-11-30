import { Injectable } from '@nestjs/common';
import { JwtPayload } from '../auth/jwt-payload';
import { Role } from '../auth/roles.enum';
import { PrismaService } from '../prisma/prisma.service';

export interface ActorContext {
  institutionId?: string;
  teacherId?: string;
  classIds: string[];
}

/**
 * GRASP - Information Expert / High Cohesion.
 * Conhece como descobrir a instituicao, o professor e as turmas de um ator
 * autenticado, para que MissionsService trate apenas de regras de missoes.
 */
@Injectable()
export class ActorContextService {
  constructor(private readonly prisma: PrismaService) {}

  async resolve(actor: JwtPayload): Promise<ActorContext> {
    switch (actor.role) {
      case Role.ESCOLA: {
        const school = await this.prisma.schoolProfile.findUnique({
          where: { userId: actor.sub },
        });
        return { institutionId: school?.institutionId, classIds: [] };
      }
      case Role.PROFESSOR: {
        const teacher = await this.prisma.teacherProfile.findUnique({
          where: { userId: actor.sub },
          include: { classes: true },
        });
        return {
          institutionId: teacher?.institutionId,
          teacherId: teacher?.id,
          classIds: teacher?.classes.map((c) => c.classId) ?? [],
        };
      }
      case Role.ADMIN: {
        const inst = await this.prisma.institution.findFirst({
          where: { active: true },
        });
        return { institutionId: inst?.id, classIds: [] };
      }
      default:
        return { classIds: [] };
    }
  }
}
