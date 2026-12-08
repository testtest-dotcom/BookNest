import {z} from 'zod';
export const bookSchema=z.object({
 title:z.string().trim().min(2,'Введите название'),author:z.string().trim().min(2,'Введите автора'),
 genre:z.enum(['fiction','fantasy','science','history','mystery']),year:z.coerce.number().int().min(1).max(new Date().getFullYear()),
 pages:z.coerce.number().int().min(1),readPages:z.coerce.number().int().min(0),
 isbn:z.string().trim().regex(/^\d{13}$/,'13 цифр ISBN'),
 description:z.string().trim().min(10,'Минимум 10 символов')
}).refine(x=>x.readPages<=x.pages,{path:['readPages'],message:'Прочитано больше общего числа страниц'});
export type BookValues=z.infer<typeof bookSchema>;
