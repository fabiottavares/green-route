import { zodResolver } from '@hookform/resolvers/zod'
import { lazy, Suspense, useId } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { StatusMessage } from '@/components/feedback/StatusMessage'
import { SubmitButton } from '@/components/form/SubmitButton'
import { TextField } from '@/components/form/TextField'
import { MapPlaceholder } from '@/components/map/MapPlaceholder'
import { Field, FieldDescription, FieldError, FieldGroup, FieldTitle } from '@/components/ui/field'
import { distanceInMeters, formatDistance, fromLngLatList, type LatLng } from '@/lib/geo'
import { useCreateRoute } from './my-routes'
import { describeCreateRouteError } from './route-errors'
import { createRouteSchema, MIN_ROUTE_POINTS, type CreateRouteValues } from './route-schemas'
import { SchedulesField } from './SchedulesField'

const RouteDrawMap = lazy(() => import('./RouteDrawMap'))

const MAP_SIZE = 'h-[55svh] min-h-80 sm:h-[28rem]'

const DEFAULT_VALUES: CreateRouteValues = { name: '', geometry: [], schedules: [] }

function pathLabel(points: LatLng[]): string {
  if (points.length === 0) return 'Nenhum ponto marcado.'
  if (points.length === 1) return 'Ponto de partida marcado.'
  let meters = 0
  for (let i = 1; i < points.length; i++) meters += distanceInMeters(points[i - 1]!, points[i]!)
  return `Trajeto de ${formatDistance(meters)}.`
}

interface NewRouteFormProps {
  /** Recebe o nome da rota como a API gravou; a tela decide para onde ir. */
  onSuccess: (routeName: string) => void
}

export function NewRouteForm({ onSuccess }: NewRouteFormProps) {
  const createRoute = useCreateRoute()
  const form = useForm({ resolver: zodResolver(createRouteSchema), defaultValues: DEFAULT_VALUES })
  const mapTitleId = useId()
  const mapHintId = useId()

  // `schedules` vai sempre no corpo, mesmo vazio: ausente ou `null`, a API responde 400.
  const submit = form.handleSubmit((values) =>
    createRoute.mutate(values, { onSuccess: (route) => onSuccess(route.name ?? values.name) }),
  )

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <FieldGroup>
        <TextField control={form.control} name="name" label="Nome da rota" autoComplete="off" />

        <Controller
          control={form.control}
          name="geometry"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <FieldTitle id={mapTitleId}>Traçado</FieldTitle>
              {/* Recebe o foco quando o traçado é o primeiro campo com erro. */}
              <div
                ref={field.ref}
                tabIndex={-1}
                role="group"
                aria-labelledby={mapTitleId}
                aria-describedby={mapHintId}
                className="rounded-3xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <Suspense fallback={<MapPlaceholder className={MAP_SIZE} />}>
                  <RouteDrawMap onChange={(points) => field.onChange(fromLngLatList(points))} className={MAP_SIZE} />
                </Suspense>
              </div>
              <div id={mapHintId} className="flex flex-col gap-1">
                {fieldState.invalid ? (
                  <FieldError errors={[fieldState.error]} />
                ) : (
                  <FieldDescription>
                    Aproxime o mapa e toque (ou clique) nos pontos do trajeto, na ordem em que a coleta passa. O
                    caminho entre eles segue as ruas, respeitando a mão. São necessários pelo menos {MIN_ROUTE_POINTS}.
                  </FieldDescription>
                )}
                <p aria-live="polite" className="text-sm text-muted-foreground">
                  {pathLabel(field.value)}
                </p>
              </div>
            </Field>
          )}
        />
      </FieldGroup>

      <SchedulesField control={form.control} />

      {createRoute.isError && <StatusMessage tone="error">{describeCreateRouteError(createRoute.error)}</StatusMessage>}

      <SubmitButton pending={createRoute.isPending}>{createRoute.isPending ? 'Salvando…' : 'Salvar rota'}</SubmitButton>
    </form>
  )
}
