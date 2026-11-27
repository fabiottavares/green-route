import { AccountDetails } from '@/features/auth'

/** Tela `/conta` (exige login). */
export function AccountPage() {
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <h1 className="text-3xl sm:text-4xl">Minha conta</h1>
      <AccountDetails />
    </section>
  )
}
