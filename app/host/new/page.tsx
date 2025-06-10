import HostForm from "./HostForm.client"


export default function NewListingPage() {
  return (
    <div className="p-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-4">Host Your Space</h1>
      <HostForm />
    </div>
  )
}
