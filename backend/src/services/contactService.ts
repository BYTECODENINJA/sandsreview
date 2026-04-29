import { PrismaClient } from '@prisma/client';
import { AppError, HttpStatus } from '../utils/response.js';
import { CreateContactInput } from '../utils/validators.js';

const prisma = new PrismaClient();

export class ContactService {
  async listContacts() {
    return prisma.contact.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async getContact(id: string) {
    const contact = await prisma.contact.findUnique({ where: { id } });
    if (!contact) {
      throw new AppError(HttpStatus.NOT_FOUND, 'Contact not found');
    }
    return contact;
  }

  async createContact(data: CreateContactInput) {
    return prisma.contact.create({
      data: {
        ...data,
        status: 'NEW',
      },
    });
  }

  async updateContactStatus(id: string, status: string) {
    const contact = await prisma.contact.findUnique({ where: { id } });
    if (!contact) {
      throw new AppError(HttpStatus.NOT_FOUND, 'Contact not found');
    }

    return prisma.contact.update({
      where: { id },
      data: { status },
    });
  }

  async deleteContact(id: string) {
    const contact = await prisma.contact.findUnique({ where: { id } });
    if (!contact) {
      throw new AppError(HttpStatus.NOT_FOUND, 'Contact not found');
    }

    await prisma.contact.delete({ where: { id } });
  }
}

export const contactService = new ContactService();
