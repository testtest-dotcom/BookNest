import {z} from 'zod';
export const bookSchema=z.object({
 title:z.string().trim().min(2).max(250),
 author_id:z.coerce.number().int().positive(),
 isbn:z.string().regex(/^\d{13}$/,'ISBN: 13 цифр'),
 genre:z.enum(['fiction','fantasy','science','history','mystery']),
 year:z.coerce.number().int().min(1).max(2100),
 copies:z.coerce.number().int().min(0).max(1000),
 rating:z.coerce.number().min(0).max(5),
 description:z.string().max(3000)
});
export type BookValues=z.infer<typeof bookSchema>;
