'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, CheckCircle, WarningCircle } from '@phosphor-icons/react/dist/ssr'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useId, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { EASE } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { submitContactForm } from './actions'
import {
  BUDGET_OPTIONS,
  INTEREST_OPTIONS,
  contactSchema,
  type ContactActionResult,
  type ContactInput,
} from './schema'

/**
 * Formulario de contacto.
 *
 * Decisiones de accesibilidad, no de estética:
 *
 * - Etiqueta SIEMPRE encima del campo, nunca placeholder como etiqueta: el
 *   placeholder desaparece al escribir y quien se distrae pierde el contexto.
 * - Errores DEBAJO del campo, ligados con `aria-describedby` + `aria-invalid`,
 *   así un lector de pantalla los anuncia al enfocar el campo.
 * - El resultado del envío va en un `role="status"` con `aria-live`, para que se
 *   anuncie sin mover el foco.
 * - `mode: 'onBlur'` en lugar de `onChange`: marcar un correo como inválido en
 *   la tercera letra que escribe el usuario es hostil.
 */
export function ContactForm({ className }: { className?: string }) {
  const [result, setResult] = useState<ContactActionResult | null>(null)
  const formId = useId()
  const reduce = useReducedMotion()

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    mode: 'onBlur',
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      company: '',
      interest: 'web',
      budget: '',
      message: '',
      botField: '',
      source: '',
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    setResult(null)

    const response = await submitContactForm({
      ...values,
      source: typeof window !== 'undefined' ? window.location.pathname : '',
    })

    setResult(response)

    if (response.status === 'success') {
      reset()
      return
    }

    // Los errores del servidor se vuelven a pintar sobre los campos: sin esto,
    // el usuario solo vería "revisa los campos" sin saber cuáles.
    if (response.fieldErrors) {
      for (const [field, message] of Object.entries(response.fieldErrors)) {
        if (message) setError(field as keyof ContactInput, { type: 'server', message })
      }
    }
  })

  if (result?.status === 'success') {
    return (
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE.out }}
        className={cn(
          'rounded-panel flex flex-col items-start gap-4 border border-[var(--border-default)] bg-[var(--surface-raised)] p-8',
          className,
        )}
        role="status"
        aria-live="polite"
      >
        <span className="grid size-12 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)]">
          <CheckCircle className="size-6" weight="duotone" aria-hidden="true" />
        </span>
        <div>
          <h3 className="font-display text-xl font-semibold tracking-tight text-[var(--text-primary)]">
            Mensaje enviado
          </h3>
          <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-[var(--text-secondary)]">
            {result.message}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setResult(null)}>
          Enviar otro mensaje
        </Button>
      </motion.div>
    )
  }

  return (
    <form onSubmit={onSubmit} className={cn('flex flex-col gap-5', className)} noValidate>
      {/* Trampa para bots. `aria-hidden` + tabIndex -1 lo esconde también de
          lectores de pantalla y del recorrido por teclado. */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor={`${formId}-bot`}>No rellenar</label>
        <input
          id={`${formId}-bot`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register('botField')}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id={`${formId}-name`}
          label="Nombre completo"
          required
          error={errors.name?.message}
          autoComplete="name"
          {...register('name')}
        />
        <Field
          id={`${formId}-email`}
          label="Correo"
          type="email"
          required
          error={errors.email?.message}
          autoComplete="email"
          inputMode="email"
          {...register('email')}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id={`${formId}-phone`}
          label="Teléfono"
          type="tel"
          hint="Opcional. Nos ayuda a responder más rápido."
          error={errors.phone?.message}
          autoComplete="tel"
          inputMode="tel"
          {...register('phone')}
        />
        <Field
          id={`${formId}-company`}
          label="Empresa"
          hint="Opcional."
          error={errors.company?.message}
          autoComplete="organization"
          {...register('company')}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          id={`${formId}-interest`}
          label="¿En qué te ayudamos?"
          required
          error={errors.interest?.message}
          options={INTEREST_OPTIONS}
          {...register('interest')}
        />
        <SelectField
          id={`${formId}-budget`}
          label="Presupuesto estimado"
          hint="Opcional. Nos permite proponerte algo realista."
          error={errors.budget?.message}
          options={BUDGET_OPTIONS}
          placeholder="Prefiero no decirlo"
          {...register('budget')}
        />
      </div>

      <Field
        id={`${formId}-message`}
        label="Cuéntanos qué necesitas"
        required
        multiline
        rows={5}
        hint="Qué problema quieres resolver, para cuándo lo necesitas y si ya tienes algo funcionando."
        error={errors.message?.message}
        {...register('message')}
      />

      {/* Consentimiento: requisito de la Ley 1581 de 2012 de protección de
          datos personales en Colombia. */}
      <div className="flex flex-col gap-2">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-[var(--border-strong)] accent-[var(--accent)]"
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? `${formId}-consent-error` : undefined}
            {...register('consent')}
          />
          <span className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Autorizo a Drakotic S.A.S a tratar mis datos personales para responder esta solicitud,
            conforme a la Ley 1581 de 2012.
          </span>
        </label>
        {errors.consent ? (
          <p
            id={`${formId}-consent-error`}
            className="flex items-center gap-1.5 text-xs text-red-400"
          >
            <WarningCircle className="size-3.5" aria-hidden="true" />
            {errors.consent.message}
          </p>
        ) : null}
      </div>

      <AnimatePresence>
        {result?.status === 'error' ? (
          <motion.p
            initial={reduce ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE.out }}
            className="rounded-input flex items-start gap-2 border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm text-red-300"
            role="alert"
          >
            <WarningCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {result.message}
          </motion.p>
        ) : null}
      </AnimatePresence>

      <Button type="submit" size="lg" disabled={isSubmitting} className="mt-1 w-full sm:w-auto">
        {isSubmitting ? (
          <>
            {/* Spinner solo aquí: es feedback de una acción puntual, no un
                estado de carga de contenido (para eso están los skeletons). */}
            <span
              className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
              aria-hidden="true"
            />
            Enviando…
          </>
        ) : (
          <>
            Enviar solicitud
            <ArrowRight className="size-4" aria-hidden="true" />
          </>
        )}
      </Button>
    </form>
  )
}

/* ────────────────────────────────────────────────────────────────────────────
   CAMPOS
   ──────────────────────────────────────────────────────────────────────────── */

/**
 * El fondo lleva el prefijo de tipo «color» en el valor arbitrario. No es
 * imprescindible —el resto del sitio usa la forma corta sin problema— pero aquí
 * hace explícito que es un color y no una imagen, que es justo la distinción que
 * se perdía en el select.
 */
const inputClass = [
  'w-full rounded-input border bg-[color:var(--surface-base)] px-3.5 py-2.5 text-sm',
  'text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]',
  'transition-[border-color,box-shadow] duration-150',
  'focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-ring)]',
  'disabled:opacity-60',
].join(' ')

type FieldProps = {
  id: string
  label: string
  error?: string
  hint?: string
  required?: boolean
  multiline?: boolean
  rows?: number
} & React.InputHTMLAttributes<HTMLInputElement> &
  React.TextareaHTMLAttributes<HTMLTextAreaElement>

function Field({
  id,
  label,
  error,
  hint,
  required,
  multiline,
  rows = 4,
  className,
  ...props
}: FieldProps) {
  const errorId = `${id}-error`
  const hintId = `${id}-hint`

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-[var(--text-primary)]">
        {label}
        {required ? (
          <span className="ml-1 text-[var(--accent-text)]" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>

      {multiline ? (
        <textarea
          id={id}
          rows={rows}
          className={cn(
            inputClass,
            'resize-y',
            error ? 'border-red-500/60' : 'border-[var(--border-default)]',
            className,
          )}
          aria-invalid={Boolean(error)}
          aria-describedby={cn(error && errorId, hint && hintId) || undefined}
          aria-required={required}
          {...props}
        />
      ) : (
        <input
          id={id}
          className={cn(
            inputClass,
            error ? 'border-red-500/60' : 'border-[var(--border-default)]',
            className,
          )}
          aria-invalid={Boolean(error)}
          aria-describedby={cn(error && errorId, hint && hintId) || undefined}
          aria-required={required}
          {...props}
        />
      )}

      {/* El hint se mantiene en el DOM aunque haya error, para no perder la
          instrucción justo cuando el usuario más la necesita. */}
      {hint ? (
        <p id={hintId} className="text-xs leading-relaxed text-[var(--text-tertiary)]">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p id={errorId} className="flex items-center gap-1.5 text-xs text-red-400">
          <WarningCircle className="size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  )
}

type SelectFieldProps = {
  id: string
  label: string
  error?: string
  hint?: string
  required?: boolean
  placeholder?: string
  options: readonly { value: string; label: string }[]
} & React.SelectHTMLAttributes<HTMLSelectElement>

function SelectField({
  id,
  label,
  error,
  hint,
  required,
  placeholder,
  options,
  className,
  ...props
}: SelectFieldProps) {
  const errorId = `${id}-error`
  const hintId = `${id}-hint`

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-[var(--text-primary)]">
        {label}
        {required ? (
          <span className="ml-1 text-[var(--accent-text)]" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>

      {/*
        `<select>` nativo y no un combobox de Radix: en móvil el selector del
        sistema es más rápido y accesible que cualquier reimplementación, y aquí
        no se necesita búsqueda ni selección múltiple.
      */}
      {/*
        El chevron va ENTERO en `style`: imagen, tamaño, posición y repetición.

        Antes su tamaño y posición eran clases (`bg-[length:…]`,
        `bg-[right…]`, `bg-no-repeat`) y eso rompía el campo de una forma difícil
        de ver: `tailwind-merge` agrupa todas las utilidades `bg-*` y conserva
        solo la última, así que consideraba el color de fondo de `inputClass` en
        conflicto con ellas y lo DESCARTABA. El fondo del select quedaba
        transparente, y el desplegable nativo —que toma su color del elemento—
        pintaba las opciones en blanco sobre blanco.

        En `style` no compiten con nada y el color sobrevive.
      */}
      <select
        id={id}
        className={cn(
          inputClass,
          'cursor-pointer appearance-none pr-10',
          error ? 'border-red-500/60' : 'border-[var(--border-default)]',
          className,
        )}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='%239a97ad'%3E%3Cpath d='M4.5 6.5 8 10l3.5-3.5'  stroke='%239a97ad' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E\")",
          backgroundSize: '16px',
          backgroundPosition: 'right 0.85rem center',
          backgroundRepeat: 'no-repeat',
        }}
        aria-invalid={Boolean(error)}
        aria-describedby={cn(error && errorId, hint && hintId) || undefined}
        aria-required={required}
        {...props}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {hint ? (
        <p id={hintId} className="text-xs leading-relaxed text-[var(--text-tertiary)]">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p id={errorId} className="flex items-center gap-1.5 text-xs text-red-400">
          <WarningCircle className="size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  )
}
