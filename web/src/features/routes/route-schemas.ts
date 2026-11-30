import { z } from 'zod'
import type { DtoCreateRouteRequest } from '@/api'
import { WEEKDAY_CODES } from '@/lib/weekdays'

/*
 * Mesmas regras de `RouteService.Create` (internal/service/route_service.go), nada além:
 * - nome não vazio após trim;
 * - geometria com pelo menos 2 pontos, latitude em [-90, 90] e longitude em [-180, 180];
 * - em cada horário: dia obrigatório e início/fim no formato HH:MM (00:00 a 23:59), a mesma
 *   regex do service e dos CHECK do banco.
 * O dia só aceita os códigos do seed (`WEEKDAY_CODES`): outro código quebra a FK e a API responde 500.
 * O backend não confere fim depois do início nem dia repetido, então o front também não.
 * `schedules` pode ser vazio, mas vai sempre no corpo: ausente ou `null`, a API responde 400.
 * `satisfies` amarra o schema ao tipo de request gerado do Swagger.
 */

const TIME = /^([01][0-9]|2[0-3]):[0-5][0-9]$/

export const MIN_ROUTE_POINTS = 2

const coordinate = z.object({ latitude: z.number(), longitude: z.number() })

const inRange = ({ latitude, longitude }: z.infer<typeof coordinate>) =>
  latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180

const schedule = z.object({
  weekdayCode: z.enum(WEEKDAY_CODES, { error: 'Escolha o dia da semana.' }),
  startAt: z.string().regex(TIME, 'Informe o início (HH:MM).'),
  endAt: z.string().regex(TIME, 'Informe o fim (HH:MM).'),
})

export const createRouteSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome da rota.'),
  geometry: z
    .array(coordinate)
    .min(MIN_ROUTE_POINTS, `Marque pelo menos ${MIN_ROUTE_POINTS} pontos da rota no mapa.`)
    .refine(
      (points) => points.every(inRange),
      'Há pontos fora do mapa: a latitude vai de -90 a 90 e a longitude de -180 a 180.',
    ),
  schedules: z.array(schedule),
}) satisfies z.ZodType<Required<DtoCreateRouteRequest>>

export type CreateRouteValues = z.infer<typeof createRouteSchema>
export type ScheduleValues = CreateRouteValues['schedules'][number]
