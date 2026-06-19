import { prisma } from "@/lib/prisma";
import type { User } from "@/generated/prisma/client";

export const userRepository = {
  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } });
  },

  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  },

  async create(data: { id: string; email: string; name?: string; avatarUrl?: string }): Promise<User> {
    return prisma.user.create({ data });
  },

  async update(id: string, data: { name?: string; avatarUrl?: string }): Promise<User> {
    return prisma.user.update({ where: { id }, data });
  },

  async delete(id: string): Promise<void> {
    await prisma.user.delete({ where: { id } });
  },
};
