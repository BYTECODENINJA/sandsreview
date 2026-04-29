import { Response } from 'express';
import { asyncHandler, sendSuccess, handleValidationError, HttpStatus } from '../utils/response.js';
import { CreateContactSchema } from '../utils/validators.js';
import { contactService } from '../services/contactService.js';
import { AuthRequest } from '../middleware/errors.js';

export const listContacts = asyncHandler(async (req: AuthRequest, res: Response) => {
  const contacts = await contactService.listContacts();
  return sendSuccess(res, contacts);
});

export const getContact = asyncHandler(async (req: AuthRequest, res: Response) => {
  const contact = await contactService.getContact(req.params.id);
  return sendSuccess(res, contact);
});

export const createContact = asyncHandler(async (req: any, res: Response) => {
  const result = CreateContactSchema.safeParse(req.body);
  if (!result.success) return handleValidationError(res, result.error);

  const contact = await contactService.createContact(result.data);
  return sendSuccess(res, contact, HttpStatus.CREATED);
});

export const updateContactStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status } = req.body;
  if (!status) {
    return sendSuccess(res, { error: 'Status is required' }, HttpStatus.BAD_REQUEST);
  }

  const contact = await contactService.updateContactStatus(req.params.id, status);
  return sendSuccess(res, contact);
});

export const deleteContact = asyncHandler(async (req: AuthRequest, res: Response) => {
  await contactService.deleteContact(req.params.id);
  return sendSuccess(res, { message: 'Contact deleted successfully' });
});
