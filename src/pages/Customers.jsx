// import { useEffect, useMemo, useState } from 'react'
// import { ref, push, onValue, remove, set } from 'firebase/database'
// import { Plus, Search, Trash2, Building2, Phone, MapPin, X, User } from 'lucide-react'
// import { db } from '../firebase'
// import { useAuth } from '../context/AuthContext'
// import { formatDate } from '../utils/helpers'
// import Loader from '../components/Loader'

// const emptyForm = { name: '', company: '', phone: '', address: '', description: '' }

// export default function Customers() {
//   const { companyId } = useAuth()
//   const [customers, setCustomers] = useState(null)
//   const [form, setForm] = useState(emptyForm)
//   const [showForm, setShowForm] = useState(false)
//   const [search, setSearch] = useState('')
//   const [saving, setSaving] = useState(false)

//   useEffect(() => {
//     if (!companyId) return
//     const custRef = ref(db, `companies/${companyId}/customers`)
//     const unsub = onValue(
//       custRef,
//       (snap) => {
//         const val = snap.val() || {}
//         const list = Object.entries(val)
//           .map(([id, c]) => ({ id, ...c }))
//           .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
//         setCustomers(list)
//       },
//       (err) => {
//         console.error('customers read failed:', err)
//         setCustomers([])
//       }
//     )
//     return () => unsub()
//   }, [companyId])

//   async function handleSubmit(e) {
//     e.preventDefault()
//     // Only name is required now
//     if (!form.name.trim()) return
//     setSaving(true)
//     try {
//       const custRef = ref(db, `companies/${companyId}/customers`)
//       await push(custRef, { ...form, createdAt: Date.now() })
//       setForm(emptyForm)
//       setShowForm(false)
//     } finally {
//       setSaving(false)
//     }
//   }

//   async function handleDelete(id) {
//     if (!confirm('Ye customer delete karna hai?')) return
//     await remove(ref(db, `companies/${companyId}/customers/${id}`))
//   }

//   const filtered = useMemo(() => {
//     if (!customers) return []
//     const q = search.toLowerCase()
//     return customers.filter(
//       (c) =>
//         c.name?.toLowerCase().includes(q) ||
//         c.company?.toLowerCase().includes(q) ||
//         c.phone?.toLowerCase().includes(q)
//     )
//   }, [customers, search])

//   return (
//     <div>
//       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
//         <div>
//           <h1 className="font-display text-2xl font-semibold text-ink">Customers</h1>
//           <p className="text-sm text-slateink mt-0.5">Manage your client records here.</p>
//         </div>
//         <button
//           onClick={() => setShowForm(true)}
//           className="flex items-center gap-2 rounded-lg bg-ink text-white text-sm font-medium px-4 py-2.5 hover:bg-inkSoft transition-colors self-start"
//         >
//           <Plus size={16} /> Add Customer
//         </button>
//       </div>

//       <div className="relative max-w-sm mb-5">
//         <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slateink" />
//         <input
//           value={search}
//           onChange={(e) => setSearch(e.target.value)}
//           placeholder="Search by name, company, phone…"
//           className="w-full rounded-lg border border-line bg-surface pl-9 pr-3 py-2.5 text-sm outline-none focus:border-teal"
//         />
//       </div>

//       {customers === null ? (
//         <Loader />
//       ) : filtered.length === 0 ? (
//         <EmptyState onAdd={() => setShowForm(true)} />
//       ) : (
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//           {filtered.map((c) => (
//             <div key={c.id} className="bg-surface rounded-2xl border border-line shadow-card p-5">
//               <div className="flex items-start justify-between">
//                 <div>
//                   {/* COMPANY NAME - BADA (Main heading) with Building icon */}
//                   <p className="font-display font-semibold text-ink text-lg flex items-center gap-2">
//                     <Building2 size={18} className="text-slateink shrink-0" />
//                     {c.company || c.name || '—'}
//                   </p>
//                   {/* CUSTOMER NAME - CHOTA (Sub heading) with User icon */}
//                   {c.name && c.company && (
//                     <p className="text-xs text-slateink flex items-center gap-1 mt-0.5">
//                       <User size={12} /> {c.name}
//                     </p>
//                   )}
//                   {!c.company && c.name && (
//                     <p className="text-xs text-slateink flex items-center gap-1 mt-0.5">
//                       <User size={12} /> Individual
//                     </p>
//                   )}
//                 </div>
//                 <button
//                   onClick={() => handleDelete(c.id)}
//                   className="text-slateink hover:text-coral transition-colors"
//                   aria-label="Delete customer"
//                 >
//                   <Trash2 size={16} />
//                 </button>
//               </div>
//               <div className="mt-3 space-y-1.5 text-sm text-ink/80">
//                 {c.phone && (
//                   <p className="flex items-center gap-2">
//                     <Phone size={13} className="text-slateink" /> {c.phone}
//                   </p>
//                 )}
//                 {c.address && (
//                   <p className="flex items-start gap-2">
//                     <MapPin size={13} className="text-slateink mt-0.5 shrink-0" /> {c.address}
//                   </p>
//                 )}
//               </div>
//               {c.description && (
//                 <p className="mt-3 text-xs text-slateink border-t border-line pt-3">{c.description}</p>
//               )}
//               <p className="mt-3 text-[11px] text-slateink/70 font-mono">
//                 Added {formatDate(c.createdAt)}
//               </p>
//             </div>
//           ))}
//         </div>
//       )}

//       {showForm && (
//         <Modal onClose={() => setShowForm(false)} title="Add Customer">
//           <form onSubmit={handleSubmit} className="space-y-4">
//             <Field label="Customer Name *">
//               <input
//                 required
//                 value={form.name}
//                 onChange={(e) => setForm({ ...form, name: e.target.value })}
//                 className="input"
//                 placeholder="e.g. Ahmed Khan"
//               />
//               <p className="text-xs text-slateink mt-1">Only name is required. All other fields are optional.</p>
//             </Field>
//             <Field label="Company">
//               <input
//                 value={form.company}
//                 onChange={(e) => setForm({ ...form, company: e.target.value })}
//                 className="input"
//                 placeholder="e.g. Khan Traders (Optional)"
//               />
//             </Field>
//             <Field label="Phone Number">
//               <input
//                 value={form.phone}
//                 onChange={(e) => setForm({ ...form, phone: e.target.value })}
//                 className="input"
//                 placeholder="03xx-xxxxxxx (Optional)"
//               />
//             </Field>
//             <Field label="Address">
//               <input
//                 value={form.address}
//                 onChange={(e) => setForm({ ...form, address: e.target.value })}
//                 className="input"
//                 placeholder="Shop / office address (Optional)"
//               />
//             </Field>
//             <Field label="Description">
//               <textarea
//                 value={form.description}
//                 onChange={(e) => setForm({ ...form, description: e.target.value })}
//                 className="input min-h-[70px]"
//                 placeholder="Notes about this customer… (Optional)"
//               />
//             </Field>
//             <button
//               type="submit"
//               disabled={saving}
//               className="w-full rounded-lg bg-teal text-white text-sm font-medium py-2.5 hover:bg-teal-dark transition-colors disabled:opacity-60"
//             >
//               {saving ? 'Saving…' : 'Save Customer'}
//             </button>
//           </form>
//         </Modal>
//       )}
//     </div>
//   )
// }

// function Field({ label, children }) {
//   return (
//     <label className="block">
//       <span className="text-xs font-medium text-slateink">{label}</span>
//       <div className="mt-1">{children}</div>
//     </label>
//   )
// }

// export function Modal({ title, onClose, children, wide = false }) {
//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
//       <div className="absolute inset-0 bg-ink/50" onClick={onClose} />
//       <div
//         className={`relative bg-surface rounded-2xl shadow-xl w-full ${
//           wide ? 'max-w-2xl' : 'max-w-md'
//         } max-h-[90vh] overflow-y-auto scrollbar-thin p-6`}
//       >
//         <div className="flex items-center justify-between mb-5">
//           <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
//           <button onClick={onClose} className="text-slateink hover:text-ink">
//             <X size={18} />
//           </button>
//         </div>
//         {children}
//       </div>
//     </div>
//   )
// }

// function EmptyState({ onAdd }) {
//   return (
//     <div className="border border-dashed border-line rounded-2xl py-16 flex flex-col items-center justify-center text-center">
//       <Building2 className="text-slateink mb-3" size={28} />
//       <p className="font-medium text-ink">Abhi tak koi customer nahi hai</p>
//       <p className="text-sm text-slateink mt-1">Pehla customer add karke shuru karein.</p>
//       <button
//         onClick={onAdd}
//         className="mt-4 flex items-center gap-2 rounded-lg bg-ink text-white text-sm font-medium px-4 py-2 hover:bg-inkSoft"
//       >
//         <Plus size={15} /> Add Customer
//       </button>
//     </div>
//   )
// }



//without customer edit

// import { useEffect, useMemo, useState } from 'react'
// import { ref, push, onValue, remove, set } from 'firebase/database'
// import {
//   Plus,
//   Search,
//   Trash2,
//   Building2,
//   Phone,
//   MapPin,
//   X,
//   User,
//   FileSpreadsheet
// } from 'lucide-react'

// import { db } from '../firebase'
// import { useAuth } from '../context/AuthContext'
// import { formatDate } from '../utils/helpers'
// import Loader from '../components/Loader'
// import { useNavigate } from 'react-router-dom'

// const emptyForm = {
//   name: '',
//   company: '',
//   phone: '',
//   address: '',
//   description: ''
// }

// export default function Customers() {
//   const { companyId } = useAuth()
//   const navigate = useNavigate()

//   const [customers, setCustomers] = useState(null)
//   const [form, setForm] = useState(emptyForm)
//   const [showForm, setShowForm] = useState(false)
//   const [search, setSearch] = useState('')
//   const [saving, setSaving] = useState(false)

//   useEffect(() => {
//     if (!companyId) return

//     const custRef = ref(
//       db,
//       `companies/${companyId}/customers`
//     )

//     const unsub = onValue(
//       custRef,
//       (snap) => {
//         const val = snap.val() || {}

//         const list = Object.entries(val)
//           .map(([id, c]) => ({
//             id,
//             ...c
//           }))
//           .sort(
//             (a, b) =>
//               (b.createdAt || 0) -
//               (a.createdAt || 0)
//           )

//         setCustomers(list)
//       },
//       (err) => {
//         console.error(
//           'customers read failed:',
//           err
//         )

//         setCustomers([])
//       }
//     )

//     return () => unsub()
//   }, [companyId])

//   /* ============================================================
//      SAVE CUSTOMER
//      Customer Name OR Company - at least one is required
//      ============================================================ */

//   async function handleSubmit(e) {
//     e.preventDefault()

//     const customerName =
//       form.name.trim()

//     const customerCompany =
//       form.company.trim()

//     // Name ya Company mein se kam az kam 1 required hai
//     if (
//       !customerName &&
//       !customerCompany
//     ) {
//       alert(
//         'Customer Name ya Customer Company mein se kam az kam aik enter karein.'
//       )
//       return
//     }

//     if (!companyId) {
//       alert('Company ID nahi mila.')
//       return
//     }

//     setSaving(true)

//     try {
//       const custRef = ref(
//         db,
//         `companies/${companyId}/customers`
//       )

//       await push(custRef, {
//         ...form,
//         name: customerName,
//         company: customerCompany,
//         createdAt: Date.now()
//       })

//       setForm(emptyForm)
//       setShowForm(false)
//     } catch (error) {
//       console.error(
//         'Customer save failed:',
//         error
//       )

//       alert(
//         'Customer save nahi ho saka. Dobara koshish karein.'
//       )
//     } finally {
//       setSaving(false)
//     }
//   }

//   /* ============================================================
//      DELETE CUSTOMER
//      ============================================================ */

//   async function handleDelete(id) {
//     if (
//       !confirm(
//         'Are You sure to delete this customer?'
//       )
//     ) {
//       return
//     }

//     await remove(
//       ref(
//         db,
//         `companies/${companyId}/customers/${id}`
//       )
//     )
//   }

//   /* ============================================================
//      CREATE QUOTATION
//      ============================================================ */

//   function handleCreateQuotation(
//     customerId
//   ) {
//     navigate(
//       `/quotation?customer=${customerId}`
//     )
//   }

//   /* ============================================================
//      SEARCH
//      ============================================================ */

//   const filtered = useMemo(() => {
//     if (!customers) return []

//     const q =
//       search.toLowerCase()

//     return customers.filter(
//       (c) =>
//         c.name
//           ?.toLowerCase()
//           .includes(q) ||
//         c.company
//           ?.toLowerCase()
//           .includes(q) ||
//         c.phone
//           ?.toLowerCase()
//           .includes(q)
//     )
//   }, [customers, search])

//   return (
//     <div>

//       {/* ========================================================
//           HEADER
//           ======================================================== */}

//       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">

//         <div>

//           <h1 className="font-display text-2xl font-semibold text-ink">
//             Customers
//           </h1>

//           <p className="text-sm text-slateink mt-0.5">
//             Manage your client records here.
//           </p>

//         </div>

//         <button
//           onClick={() =>
//             setShowForm(true)
//           }
//           className="flex items-center gap-2 rounded-lg bg-ink text-white text-sm font-medium px-4 py-2.5 hover:bg-inkSoft transition-colors self-start"
//         >
//           <Plus size={16} />

//           Add Customer
//         </button>

//       </div>


//       {/* ========================================================
//           SEARCH
//           ======================================================== */}

//       <div className="relative max-w-sm mb-5">

//         <Search
//           size={16}
//           className="absolute left-3 top-1/2 -translate-y-1/2 text-slateink"
//         />

//         <input
//           value={search}
//           onChange={(e) =>
//             setSearch(e.target.value)
//           }
//           placeholder="Search by name, company, phone…"
//           className="w-full rounded-lg border border-line bg-surface pl-9 pr-3 py-2.5 text-sm outline-none focus:border-teal"
//         />

//       </div>


//       {/* ========================================================
//           CUSTOMER LIST
//           ======================================================== */}

//       {customers === null ? (

//         <Loader />

//       ) : filtered.length === 0 ? (

//         <EmptyState
//           onAdd={() =>
//             setShowForm(true)
//           }
//         />

//       ) : (

//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

//           {filtered.map((c) => (

//             <div
//               key={c.id}
//               className="bg-surface rounded-2xl border border-line shadow-card p-5"
//             >

//               <div className="flex items-start justify-between">

//                 <div>

//                   {/* COMPANY NAME */}
//                   <p className="font-display font-semibold text-ink text-lg flex items-center gap-2">

//                     <Building2
//                       size={18}
//                       className="text-slateink shrink-0"
//                     />

//                     {c.company ||
//                       c.name ||
//                       '—'}

//                   </p>


//                   {/* CUSTOMER NAME */}
//                   {c.name &&
//                     c.company && (

//                       <p className="text-xs text-slateink flex items-center gap-1 mt-0.5">

//                         <User size={12} />

//                         {c.name}

//                       </p>

//                     )}


//                   {!c.company &&
//                     c.name && (

//                       <p className="text-xs text-slateink flex items-center gap-1 mt-0.5">

//                         <User size={12} />

//                         Individual

//                       </p>

//                     )}

//                 </div>


//                 {/* DELETE */}

//                 <button
//                   onClick={() =>
//                     handleDelete(c.id)
//                   }
//                   className="text-slateink hover:text-coral transition-colors"
//                   aria-label="Delete customer"
//                 >

//                   <Trash2 size={16} />

//                 </button>

//               </div>


//               {/* ==================================================
//                   PHONE + ADDRESS
//                   ================================================== */}

//               <div className="mt-3 space-y-1.5 text-sm text-ink/80">

//                 {c.phone && (

//                   <p className="flex items-center gap-2">

//                     <Phone
//                       size={13}
//                       className="text-slateink"
//                     />

//                     {c.phone}

//                   </p>

//                 )}


//                 {c.address && (

//                   <p className="flex items-start gap-2">

//                     <MapPin
//                       size={13}
//                       className="text-slateink mt-0.5 shrink-0"
//                     />

//                     {c.address}

//                   </p>

//                 )}

//               </div>


//               {/* ==================================================
//                   DESCRIPTION
//                   ================================================== */}

//               {c.description && (

//                 <p className="mt-3 text-xs text-slateink border-t border-line pt-3">

//                   {c.description}

//                 </p>

//               )}


//               {/* ==================================================
//                   CREATED DATE
//                   ================================================== */}

//               <p className="mt-3 text-[11px] text-slateink/70 font-mono">

//                 Added {formatDate(c.createdAt)}

//               </p>


//               {/* ==================================================
//                   CREATE QUOTATION
//                   ================================================== */}

//               <button
//                 onClick={() =>
//                   handleCreateQuotation(
//                     c.id
//                   )
//                 }
//                 className="mt-3 w-full flex items-center justify-center gap-2 rounded-lg bg-teal/10 text-teal-dark text-sm font-medium py-2 hover:bg-teal/20 transition-colors border border-teal/20"
//               >

//                 <FileSpreadsheet
//                   size={15}
//                 />

//                 Create Quotation

//               </button>

//             </div>

//           ))}

//         </div>

//       )}


//       {/* ========================================================
//           ADD CUSTOMER MODAL
//           ======================================================== */}

//       {showForm && (

//         <Modal
//           onClose={() =>
//             setShowForm(false)
//           }
//           title="Add Customer"
//         >

//           <form
//             onSubmit={handleSubmit}
//             className="space-y-4"
//           >

//             {/* ==================================================
//                 CUSTOMER NAME
//                 ================================================== */}

//             <Field label="Customer Name">

//               <input
//                 value={form.name}
//                 onChange={(e) =>
//                   setForm({
//                     ...form,
//                     name: e.target.value
//                   })
//                 }
//                 className="input"
//                 placeholder="e.g. Ahmed Khan"
//               />

//             </Field>


//             {/* ==================================================
//                 COMPANY
//                 ================================================== */}

//             <Field label="Customer Company">

//               <input
//                 value={form.company}
//                 onChange={(e) =>
//                   setForm({
//                     ...form,
//                     company:
//                       e.target.value
//                   })
//                 }
//                 className="input"
//                 placeholder="e.g. Khan Traders"
//               />

//             </Field>


//             {/* ==================================================
//                 REQUIRED MESSAGE
//                 ================================================== */}

//             <p className="text-xs text-slateink bg-paper rounded-lg px-3 py-2">

//               Customer Name ya Customer Company
//               mein se <strong>kam az kam aik</strong> enter karna
//               zaroori hai.

//             </p>


//             {/* ==================================================
//                 PHONE
//                 ================================================== */}

//             <Field label="Phone Number">

//               <input
//                 value={form.phone}
//                 onChange={(e) =>
//                   setForm({
//                     ...form,
//                     phone: e.target.value
//                   })
//                 }
//                 className="input"
//                 placeholder="03xx-xxxxxxx (Optional)"
//               />

//             </Field>


//             {/* ==================================================
//                 ADDRESS
//                 ================================================== */}

//             <Field label="Address">

//               <input
//                 value={form.address}
//                 onChange={(e) =>
//                   setForm({
//                     ...form,
//                     address:
//                       e.target.value
//                   })
//                 }
//                 className="input"
//                 placeholder="Shop / office address (Optional)"
//               />

//             </Field>


//             {/* ==================================================
//                 DESCRIPTION
//                 ================================================== */}

//             <Field label="Description">

//               <textarea
//                 value={
//                   form.description
//                 }
//                 onChange={(e) =>
//                   setForm({
//                     ...form,
//                     description:
//                       e.target.value
//                   })
//                 }
//                 className="input min-h-[70px]"
//                 placeholder="Notes about this customer… (Optional)"
//               />

//             </Field>


//             {/* ==================================================
//                 SAVE
//                 ================================================== */}

//             <button
//               type="submit"
//               disabled={saving}
//               className="w-full rounded-lg bg-teal text-white text-sm font-medium py-2.5 hover:bg-teal-dark transition-colors disabled:opacity-60"
//             >

//               {saving
//                 ? 'Saving…'
//                 : 'Save Customer'}

//             </button>

//           </form>

//         </Modal>

//       )}

//     </div>
//   )
// }


// /* ================================================================
//    FIELD
//    ================================================================ */

// function Field({
//   label,
//   children
// }) {
//   return (
//     <label className="block">

//       <span className="text-xs font-medium text-slateink">
//         {label}
//       </span>

//       <div className="mt-1">
//         {children}
//       </div>

//     </label>
//   )
// }


// /* ================================================================
//    MODAL
//    ================================================================ */

// export function Modal({
//   title,
//   onClose,
//   children,
//   wide = false
// }) {

//   return (

//     <div className="fixed inset-0 z-50 flex items-center justify-center px-4">

//       <div
//         className="absolute inset-0 bg-ink/50"
//         onClick={onClose}
//       />

//       <div
//         className={`relative bg-surface rounded-2xl shadow-xl w-full ${
//           wide
//             ? 'max-w-2xl'
//             : 'max-w-md'
//         } max-h-[90vh] overflow-y-auto scrollbar-thin p-6`}
//       >

//         <div className="flex items-center justify-between mb-5">

//           <h3 className="font-display text-lg font-semibold text-ink">
//             {title}
//           </h3>

//           <button
//             onClick={onClose}
//             className="text-slateink hover:text-ink"
//           >

//             <X size={18} />

//           </button>

//         </div>

//         {children}

//       </div>

//     </div>

//   )
// }


// /* ================================================================
//    EMPTY STATE
//    ================================================================ */

// function EmptyState({
//   onAdd
// }) {

//   return (

//     <div className="border border-dashed border-line rounded-2xl py-16 flex flex-col items-center justify-center text-center">

//       <Building2
//         className="text-slateink mb-3"
//         size={28}
//       />

//       <p className="font-medium text-ink">
//         Abhi tak koi customer nahi hai
//       </p>

//       <p className="text-sm text-slateink mt-1">
//         Pehla customer add karke shuru karein.
//       </p>

//       <button
//         onClick={onAdd}
//         className="mt-4 flex items-center gap-2 rounded-lg bg-ink text-white text-sm font-medium px-4 py-2 hover:bg-inkSoft"
//       >

//         <Plus size={15} />

//         Add Customer

//       </button>

//     </div>

//   )
// }




//with customer edit


// import { useEffect, useMemo, useState } from 'react'
// import { ref, push, onValue, remove, set } from 'firebase/database'
// import {
//   Plus,
//   Search,
//   Trash2,
//   Pencil,
//   Building2,
//   Phone,
//   MapPin,
//   X,
//   User,
//   FileSpreadsheet
// } from 'lucide-react'

// import { db } from '../firebase'
// import { useAuth } from '../context/AuthContext'
// import { formatDate } from '../utils/helpers'
// import Loader from '../components/Loader'
// import { useNavigate } from 'react-router-dom'

// const emptyForm = {
//   name: '',
//   company: '',
//   phone: '',
//   address: '',
//   description: ''
// }

// export default function Customers() {
//   const { companyId } = useAuth()
//   const navigate = useNavigate()

//   const [customers, setCustomers] = useState(null)
//   const [form, setForm] = useState(emptyForm)
//   const [showForm, setShowForm] = useState(false)
//   const [editingCustomer, setEditingCustomer] = useState(null)
//   const [search, setSearch] = useState('')
//   const [saving, setSaving] = useState(false)

//   useEffect(() => {
//     if (!companyId) return

//     const custRef = ref(
//       db,
//       `companies/${companyId}/customers`
//     )

//     const unsub = onValue(
//       custRef,
//       (snap) => {
//         const val = snap.val() || {}

//         const list = Object.entries(val)
//           .map(([id, c]) => ({
//             id,
//             ...c
//           }))
//           .sort(
//             (a, b) =>
//               (b.createdAt || 0) -
//               (a.createdAt || 0)
//           )

//         setCustomers(list)
//       },
//       (err) => {
//         console.error(
//           'customers read failed:',
//           err
//         )

//         setCustomers([])
//       }
//     )

//     return () => unsub()
//   }, [companyId])

//   /* ============================================================
//      SAVE CUSTOMER
//      Customer Name OR Company - at least one is required
//      ============================================================ */

//   async function handleSubmit(e) {
//     e.preventDefault()

//     const customerName = form.name.trim()
//     const customerCompany = form.company.trim()

//     if (!customerName && !customerCompany) {
//       alert(
//         'Customer Name ya Customer Company mein se kam az kam aik enter karein.'
//       )
//       return
//     }

//     if (!companyId) {
//       alert('Company ID nahi mila.')
//       return
//     }

//     setSaving(true)

//     try {
//       if (editingCustomer) {
//         await set(
//           ref(
//             db,
//             `companies/${companyId}/customers/${editingCustomer.id}`
//           ),
//           {
//             ...form,
//             name: customerName,
//             company: customerCompany,
//             createdAt:
//               editingCustomer.createdAt || Date.now(),
//             updatedAt: Date.now()
//           }
//         )
//       } else {
//         const custRef = ref(
//           db,
//           `companies/${companyId}/customers`
//         )

//         await push(custRef, {
//           ...form,
//           name: customerName,
//           company: customerCompany,
//           createdAt: Date.now()
//         })
//       }

//       setForm(emptyForm)
//       setEditingCustomer(null)
//       setShowForm(false)
//     } catch (error) {
//       console.error(
//         'Customer save/update failed:',
//         error
//       )

//       alert(
//         editingCustomer
//           ? 'Customer update nahi ho saka. Dobara koshish karein.'
//           : 'Customer save nahi ho saka. Dobara koshish karein.'
//       )
//     } finally {
//       setSaving(false)
//     }
//   }

//   /* ============================================================
//      EDIT CUSTOMER
//      ============================================================ */

//   function handleEdit(customer) {
//     setEditingCustomer(customer)

//     setForm({
//       name: customer.name || '',
//       company: customer.company || '',
//       phone: customer.phone || '',
//       address: customer.address || '',
//       description: customer.description || ''
//     })

//     setShowForm(true)
//   }

//   /* ============================================================
//      DELETE CUSTOMER
//      ============================================================ */

//   async function handleDelete(id) {
//     if (
//       !confirm(
//         'Are You sure to delete this customer?'
//       )
//     ) {
//       return
//     }

//     await remove(
//       ref(
//         db,
//         `companies/${companyId}/customers/${id}`
//       )
//     )
//   }

//   /* ============================================================
//      CREATE QUOTATION
//      ============================================================ */

//   function handleCreateQuotation(
//     customerId
//   ) {
//     navigate(
//       `/quotation?customer=${customerId}`
//     )
//   }

//   /* ============================================================
//      SEARCH
//      ============================================================ */

//   const filtered = useMemo(() => {
//     if (!customers) return []

//     const q =
//       search.toLowerCase()

//     return customers.filter(
//       (c) =>
//         c.name
//           ?.toLowerCase()
//           .includes(q) ||
//         c.company
//           ?.toLowerCase()
//           .includes(q) ||
//         c.phone
//           ?.toLowerCase()
//           .includes(q)
//     )
//   }, [customers, search])

//   return (
//     <div>

//       {/* ========================================================
//           HEADER
//           ======================================================== */}

//       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">

//         <div>

//           <h1 className="font-display text-2xl font-semibold text-ink">
//             Customers
//           </h1>

//           <p className="text-sm text-slateink mt-0.5">
//             Manage your client records here.
//           </p>

//         </div>

//         <button
//           onClick={() => {
//             setEditingCustomer(null)
//             setForm(emptyForm)
//             setShowForm(true)
//           }}
//           className="flex items-center gap-2 rounded-lg bg-ink text-white text-sm font-medium px-4 py-2.5 hover:bg-inkSoft transition-colors self-start"
//         >
//           <Plus size={16} />

//           Add Customer
//         </button>

//       </div>


//       {/* ========================================================
//           SEARCH
//           ======================================================== */}

//       <div className="relative max-w-sm mb-5">

//         <Search
//           size={16}
//           className="absolute left-3 top-1/2 -translate-y-1/2 text-slateink"
//         />

//         <input
//           value={search}
//           onChange={(e) =>
//             setSearch(e.target.value)
//           }
//           placeholder="Search by name, company, phone…"
//           className="w-full rounded-lg border border-line bg-surface pl-9 pr-3 py-2.5 text-sm outline-none focus:border-teal"
//         />

//       </div>


//       {/* ========================================================
//           CUSTOMER LIST
//           ======================================================== */}

//       {customers === null ? (

//         <Loader />

//       ) : filtered.length === 0 ? (

//         <EmptyState
//           onAdd={() =>
//             setShowForm(true)
//           }
//         />

//       ) : (

//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

//           {filtered.map((c) => (

//             <div
//               key={c.id}
//               className="bg-surface rounded-2xl border border-line shadow-card p-5"
//             >

//               <div className="flex items-start justify-between">

//                 <div>

//                   {/* COMPANY NAME */}
//                   <p className="font-display font-semibold text-ink text-lg flex items-center gap-2">

//                     <Building2
//                       size={18}
//                       className="text-slateink shrink-0"
//                     />

//                     {c.company ||
//                       c.name ||
//                       '—'}

//                   </p>


//                   {/* CUSTOMER NAME */}
//                   {c.name &&
//                     c.company && (

//                       <p className="text-xs text-slateink flex items-center gap-1 mt-0.5">

//                         <User size={12} />

//                         {c.name}

//                       </p>

//                     )}


//                   {!c.company &&
//                     c.name && (

//                       <p className="text-xs text-slateink flex items-center gap-1 mt-0.5">

//                         <User size={12} />

//                         Individual

//                       </p>

//                     )}

//                 </div>


//                 {/* EDIT + DELETE */}

//                 <div className="flex items-center gap-2">

//                   <button
//                     onClick={() =>
//                       handleEdit(c)
//                     }
//                     className="text-slateink hover:text-ink transition-colors"
//                     aria-label="Edit customer"
//                     title="Edit customer"
//                   >
//                     <Pencil size={16} />
//                   </button>

//                   <button
//                     onClick={() =>
//                       handleDelete(c.id)
//                     }
//                     className="text-slateink hover:text-coral transition-colors"
//                     aria-label="Delete customer"
//                     title="Delete customer"
//                   >

//                     <Trash2 size={16} />

//                   </button>

//                 </div>

//               </div>


//               {/* ==================================================
//                   PHONE + ADDRESS
//                   ================================================== */}

//               <div className="mt-3 space-y-1.5 text-sm text-ink/80">

//                 {c.phone && (

//                   <p className="flex items-center gap-2">

//                     <Phone
//                       size={13}
//                       className="text-slateink"
//                     />

//                     {c.phone}

//                   </p>

//                 )}


//                 {c.address && (

//                   <p className="flex items-start gap-2">

//                     <MapPin
//                       size={13}
//                       className="text-slateink mt-0.5 shrink-0"
//                     />

//                     {c.address}

//                   </p>

//                 )}

//               </div>


//               {/* ==================================================
//                   DESCRIPTION
//                   ================================================== */}

//               {c.description && (

//                 <p className="mt-3 text-xs text-slateink border-t border-line pt-3">

//                   {c.description}

//                 </p>

//               )}


//               {/* ==================================================
//                   CREATED DATE
//                   ================================================== */}

//               <p className="mt-3 text-[11px] text-slateink/70 font-mono">

//                 Added {formatDate(c.createdAt)}

//               </p>


//               {/* ==================================================
//                   CREATE QUOTATION
//                   ================================================== */}

//               <button
//                 onClick={() =>
//                   handleCreateQuotation(
//                     c.id
//                   )
//                 }
//                 className="mt-3 w-full flex items-center justify-center gap-2 rounded-lg bg-teal/10 text-teal-dark text-sm font-medium py-2 hover:bg-teal/20 transition-colors border border-teal/20"
//               >

//                 <FileSpreadsheet
//                   size={15}
//                 />

//                 Create Quotation

//               </button>

//             </div>

//           ))}

//         </div>

//       )}


//       {/* ========================================================
//           ADD CUSTOMER MODAL
//           ======================================================== */}

//       {showForm && (

//         <Modal
//           onClose={() => {
//             setShowForm(false)
//             setEditingCustomer(null)
//             setForm(emptyForm)
//           }}
//           title={
//             editingCustomer
//               ? 'Edit Customer'
//               : 'Add Customer'
//           }
//         >

//           <form
//             onSubmit={handleSubmit}
//             className="space-y-4"
//           >

//             {/* ==================================================
//                 CUSTOMER NAME
//                 ================================================== */}

//             <Field label="Customer Name">

//               <input
//                 value={form.name}
//                 onChange={(e) =>
//                   setForm({
//                     ...form,
//                     name: e.target.value
//                   })
//                 }
//                 className="input"
//                 placeholder="e.g. Ahmed Khan"
//               />

//             </Field>


//             {/* ==================================================
//                 COMPANY
//                 ================================================== */}

//             <Field label="Customer Company">

//               <input
//                 value={form.company}
//                 onChange={(e) =>
//                   setForm({
//                     ...form,
//                     company:
//                       e.target.value
//                   })
//                 }
//                 className="input"
//                 placeholder="e.g. Khan Traders"
//               />

//             </Field>


//             {/* ==================================================
//                 REQUIRED MESSAGE
//                 ================================================== */}

//             <p className="text-xs text-slateink bg-paper rounded-lg px-3 py-2">
//                 At least one of Customer Name or Customer Company is required.

//             </p>


//             {/* ==================================================
//                 PHONE
//                 ================================================== */}

//             <Field label="Phone Number">

//               <input
//                 value={form.phone}
//                 onChange={(e) =>
//                   setForm({
//                     ...form,
//                     phone: e.target.value
//                   })
//                 }
//                 className="input"
//                 placeholder="03xx-xxxxxxx (Optional)"
//               />

//             </Field>


//             {/* ==================================================
//                 ADDRESS
//                 ================================================== */}

//             <Field label="Address">

//               <input
//                 value={form.address}
//                 onChange={(e) =>
//                   setForm({
//                     ...form,
//                     address:
//                       e.target.value
//                   })
//                 }
//                 className="input"
//                 placeholder="Shop / office address (Optional)"
//               />

//             </Field>


//             {/* ==================================================
//                 DESCRIPTION
//                 ================================================== */}

//             <Field label="Description">

//               <textarea
//                 value={
//                   form.description
//                 }
//                 onChange={(e) =>
//                   setForm({
//                     ...form,
//                     description:
//                       e.target.value
//                   })
//                 }
//                 className="input min-h-[70px]"
//                 placeholder="Notes about this customer… (Optional)"
//               />

//             </Field>


//             {/* ==================================================
//                 SAVE
//                 ================================================== */}

//             <button
//               type="submit"
//               disabled={saving}
//               className="w-full rounded-lg bg-teal text-white text-sm font-medium py-2.5 hover:bg-teal-dark transition-colors disabled:opacity-60"
//             >

//               {saving
//                 ? editingCustomer
//                   ? 'Updating…'
//                   : 'Saving…'
//                 : editingCustomer
//                   ? 'Update Customer'
//                   : 'Save Customer'}

//             </button>

//           </form>

//         </Modal>

//       )}

//     </div>
//   )
// }


// /* ================================================================
//    FIELD
//    ================================================================ */

// function Field({
//   label,
//   children
// }) {
//   return (
//     <label className="block">

//       <span className="text-xs font-medium text-slateink">
//         {label}
//       </span>

//       <div className="mt-1">
//         {children}
//       </div>

//     </label>
//   )
// }


// /* ================================================================
//    MODAL
//    ================================================================ */

// export function Modal({
//   title,
//   onClose,
//   children,
//   wide = false
// }) {

//   return (

//     <div className="fixed inset-0 z-50 flex items-center justify-center px-4">

//       <div
//         className="absolute inset-0 bg-ink/50"
//         onClick={onClose}
//       />

//       <div
//         className={`relative bg-surface rounded-2xl shadow-xl w-full ${
//           wide
//             ? 'max-w-2xl'
//             : 'max-w-md'
//         } max-h-[90vh] overflow-y-auto scrollbar-thin p-6`}
//       >

//         <div className="flex items-center justify-between mb-5">

//           <h3 className="font-display text-lg font-semibold text-ink">
//             {title}
//           </h3>

//           <button
//             onClick={onClose}
//             className="text-slateink hover:text-ink"
//           >

//             <X size={18} />

//           </button>

//         </div>

//         {children}

//       </div>

//     </div>

//   )
// }


// /* ================================================================
//    EMPTY STATE
//    ================================================================ */

// function EmptyState({
//   onAdd
// }) {

//   return (

//     <div className="border border-dashed border-line rounded-2xl py-16 flex flex-col items-center justify-center text-center">

//       <Building2
//         className="text-slateink mb-3"
//         size={28}
//       />

//       <p className="font-medium text-ink">
//         Abhi tak koi customer nahi hai
//       </p>

//       <p className="text-sm text-slateink mt-1">
//         Pehla customer add karke shuru karein.
//       </p>

//       <button
//         onClick={onAdd}
//         className="mt-4 flex items-center gap-2 rounded-lg bg-ink text-white text-sm font-medium px-4 py-2 hover:bg-inkSoft"
//       >

//         <Plus size={15} />

//         Add Customer

//       </button>

//     </div>

//   )
// }




import { useEffect, useMemo, useRef, useState } from 'react'
import { ref, push, onValue, remove, set } from 'firebase/database'
import {
  Plus,
  Search,
  Trash2,
  Pencil,
  Building2,
  Phone,
  MapPin,
  X,
  User,
  FileSpreadsheet,
  Download,
  Upload
} from 'lucide-react'
import * as XLSX from 'xlsx'

import { db } from '../firebase'
import { useAuth } from '../context/AuthContext'
import { formatDate } from '../utils/helpers'
import Loader from '../components/Loader'
import { useNavigate } from 'react-router-dom'

const emptyForm = {
  name: '',
  company: '',
  phone: '',
  address: '',
  description: ''
}

/* Excel column headers (import/export ke liye) */
const EXCEL_HEADERS = [
  'Customer Name',
  'Customer Company',
  'Phone Number',
  'Address',
  'Description'
]

export default function Customers() {
  const { companyId } = useAuth()
  const navigate = useNavigate()

  const [customers, setCustomers] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [showForm, setShowForm] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState(null)
  const [search, setSearch] = useState('')
  const [saving, setSaving] = useState(false)
  const [importing, setImporting] = useState(false)

  const fileInputRef = useRef(null)

  useEffect(() => {
    if (!companyId) return

    const custRef = ref(db, `companies/${companyId}/customers`)

    const unsub = onValue(
      custRef,
      (snap) => {
        const val = snap.val() || {}

        const list = Object.entries(val)
          .map(([id, c]) => ({ id, ...c }))
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))

        setCustomers(list)
      },
      (err) => {
        console.error('customers read failed:', err)
        setCustomers([])
      }
    )

    return () => unsub()
  }, [companyId])

  /* ============================================================
     SAVE CUSTOMER
     ============================================================ */

  async function handleSubmit(e) {
    e.preventDefault()

    const customerName = form.name.trim()
    const customerCompany = form.company.trim()

    if (!customerName && !customerCompany) {
      alert(
        'Customer Name ya Customer Company mein se kam az kam aik enter karein.'
      )
      return
    }

    if (!companyId) {
      alert('Company ID nahi mila.')
      return
    }

    setSaving(true)

    try {
      if (editingCustomer) {
        await set(
          ref(db, `companies/${companyId}/customers/${editingCustomer.id}`),
          {
            ...form,
            name: customerName,
            company: customerCompany,
            createdAt: editingCustomer.createdAt || Date.now(),
            updatedAt: Date.now()
          }
        )
      } else {
        const custRef = ref(db, `companies/${companyId}/customers`)
        await push(custRef, {
          ...form,
          name: customerName,
          company: customerCompany,
          createdAt: Date.now()
        })
      }

      setForm(emptyForm)
      setEditingCustomer(null)
      setShowForm(false)
    } catch (error) {
      console.error('Customer save/update failed:', error)
      alert(
        editingCustomer
          ? 'Customer update nahi ho saka. Dobara koshish karein.'
          : 'Customer save nahi ho saka. Dobara koshish karein.'
      )
    } finally {
      setSaving(false)
    }
  }

  /* ============================================================
     EDIT CUSTOMER
     ============================================================ */

  function handleEdit(customer) {
    setEditingCustomer(customer)
    setForm({
      name: customer.name || '',
      company: customer.company || '',
      phone: customer.phone || '',
      address: customer.address || '',
      description: customer.description || ''
    })
    setShowForm(true)
  }

  /* ============================================================
     DELETE CUSTOMER
     ============================================================ */

  async function handleDelete(id) {
    if (!confirm('Are You sure to delete this customer?')) return

    await remove(ref(db, `companies/${companyId}/customers/${id}`))
  }

  /* ============================================================
     CREATE QUOTATION
     ============================================================ */

  function handleCreateQuotation(customerId) {
    navigate(`/quotation?customer=${customerId}`)
  }

  /* ============================================================
     EXPORT TO EXCEL
     ============================================================ */

  function handleExport() {
    if (!customers || customers.length === 0) {
      alert('Export karne ke liye koi customer nahi hai.')
      return
    }

    const rows = customers.map((c) => ({
      'Customer Name': c.name || '',
      'Customer Company': c.company || '',
      'Phone Number': c.phone || '',
      Address: c.address || '',
      Description: c.description || ''
    }))

    const worksheet = XLSX.utils.json_to_sheet(rows, {
      header: EXCEL_HEADERS
    })

    // Column widths thodi achi kar dete hain
    worksheet['!cols'] = [
      { wch: 22 },
      { wch: 25 },
      { wch: 16 },
      { wch: 32 },
      { wch: 35 }
    ]

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Customers')

    const fileName = `customers_${new Date()
      .toISOString()
      .slice(0, 10)}.xlsx`

    XLSX.writeFile(workbook, fileName)
  }

  /* ============================================================
     IMPORT FROM EXCEL
     ============================================================ */

  function handleImportClick() {
    fileInputRef.current?.click()
  }

  async function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!companyId) {
      alert('Company ID nahi mila.')
      e.target.value = ''
      return
    }

    setImporting(true)

    try {
      const data = await file.arrayBuffer()
      const workbook = XLSX.read(data)
      const sheetName = workbook.SheetNames[0]
      const sheet = workbook.Sheets[sheetName]

      const rawRows = XLSX.utils.sheet_to_json(sheet, { defval: '' })

      if (rawRows.length === 0) {
        alert('Excel file khali hai ya data nahi mila.')
        setImporting(false)
        e.target.value = ''
        return
      }

      // Flexible column names support
      const pick = (row, keys) => {
        for (const k of keys) {
          const found = Object.keys(row).find(
            (rk) => rk.toLowerCase().trim() === k.toLowerCase().trim()
          )
          if (found && String(row[found]).trim() !== '') {
            return String(row[found]).trim()
          }
        }
        return ''
      }

      const validRows = []
      let skipped = 0

      for (const row of rawRows) {
        const name = pick(row, [
          'Customer Name',
          'Name',
          'Customer'
        ])
        const company = pick(row, [
          'Customer Company',
          'Company',
          'Company Name',
          'Firm'
        ])
        const phone = pick(row, [
          'Phone Number',
          'Phone',
          'Mobile',
          'Contact'
        ])
        const address = pick(row, ['Address', 'Location'])
        const description = pick(row, [
          'Description',
          'Notes',
          'Note',
          'Remarks'
        ])

        // At least name ya company hona chahiye
        if (!name && !company) {
          skipped++
          continue
        }

        validRows.push({
          name,
          company,
          phone,
          address,
          description,
          createdAt: Date.now()
        })
      }

      if (validRows.length === 0) {
        alert(
          'Koi valid customer row nahi mili. Kam az kam Customer Name ya Customer Company column zaroori hai.'
        )
        setImporting(false)
        e.target.value = ''
        return
      }

      const confirmMsg =
        `${validRows.length} customer(s) import kiye jayenge.` +
        (skipped > 0 ? ` ${skipped} row(s) skip hui (name/company missing).` : '') +
        '\n\nKya aap continue karna chahte hain?'

      if (!confirm(confirmMsg)) {
        setImporting(false)
        e.target.value = ''
        return
      }

      // Firestore / RTDB me sequential push
      const custRef = ref(db, `companies/${companyId}/customers`)

      for (const row of validRows) {
        await push(custRef, row)
      }

      alert(`✅ ${validRows.length} customer(s) successfully import ho gaye.`)
    } catch (err) {
      console.error('Import failed:', err)
      alert('Excel import nahi ho saka. File format check karein (.xlsx / .xls / .csv).')
    } finally {
      setImporting(false)
      e.target.value = ''
    }
  }

  /* ============================================================
     SEARCH
     ============================================================ */

  const filtered = useMemo(() => {
    if (!customers) return []

    const q = search.toLowerCase().trim()
    if (!q) return customers

    return customers.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.company?.toLowerCase().includes(q) ||
        c.phone?.toLowerCase().includes(q)
    )
  }, [customers, search])

  return (
    <div>
      {/* ========================================================
          HEADER
          ======================================================== */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">
            Customers
          </h1>
          <p className="text-sm text-slateink mt-0.5">
            Manage your client records here.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          {/* IMPORT BUTTON */}
          <button
            type="button"
            onClick={handleImportClick}
            disabled={importing}
            className="flex items-center gap-2 rounded-lg border border-line bg-surface text-ink text-sm font-medium px-4 py-2.5 hover:bg-paper transition-colors disabled:opacity-60"
            title="Import customers from Excel"
          >
            <Upload size={16} />
            {importing ? 'Importing…' : 'Import'}
          </button>

          {/* EXPORT BUTTON */}
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center gap-2 rounded-lg border border-line bg-surface text-ink text-sm font-medium px-4 py-2.5 hover:bg-paper transition-colors"
            title="Export customers to Excel"
          >
            <Download size={16} />
            Export
          </button>

          {/* ADD BUTTON */}
          <button
            onClick={() => {
              setEditingCustomer(null)
              setForm(emptyForm)
              setShowForm(true)
            }}
            className="flex items-center gap-2 rounded-lg bg-ink text-white text-sm font-medium px-4 py-2.5 hover:bg-inkSoft transition-colors"
          >
            <Plus size={16} />
            Add Customer
          </button>
        </div>
      </div>

      {/* Hidden file input for import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* ========================================================
          SEARCH
          ======================================================== */}

      <div className="relative max-w-sm mb-5">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slateink"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, company, phone…"
          className="w-full rounded-lg border border-line bg-surface pl-9 pr-3 py-2.5 text-sm outline-none focus:border-teal"
        />
      </div>

      {/* ========================================================
          CUSTOMER LIST
          ======================================================== */}

      {customers === null ? (
        <Loader />
      ) : filtered.length === 0 ? (
        <EmptyState onAdd={() => setShowForm(true)} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c) => (
            <div
              key={c.id}
              className="bg-surface rounded-2xl border border-line shadow-card p-5"
            >
              <div className="flex items-start justify-between">
                <div>
                  {/* COMPANY NAME */}
                  <p className="font-display font-semibold text-ink text-lg flex items-center gap-2">
                    <Building2 size={18} className="text-slateink shrink-0" />
                    {c.company || c.name || '—'}
                  </p>

                  {/* CUSTOMER NAME */}
                  {c.name && c.company && (
                    <p className="text-xs text-slateink flex items-center gap-1 mt-0.5">
                      <User size={12} />
                      {c.name}
                    </p>
                  )}

                  {!c.company && c.name && (
                    <p className="text-xs text-slateink flex items-center gap-1 mt-0.5">
                      <User size={12} />
                      Individual
                    </p>
                  )}
                </div>

                {/* EDIT + DELETE */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleEdit(c)}
                    className="text-slateink hover:text-ink transition-colors"
                    aria-label="Edit customer"
                    title="Edit customer"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="text-slateink hover:text-coral transition-colors"
                    aria-label="Delete customer"
                    title="Delete customer"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {/* PHONE + ADDRESS */}
              <div className="mt-3 space-y-1.5 text-sm text-ink/80">
                {c.phone && (
                  <p className="flex items-center gap-2">
                    <Phone size={13} className="text-slateink" />
                    {c.phone}
                  </p>
                )}
                {c.address && (
                  <p className="flex items-start gap-2">
                    <MapPin size={13} className="text-slateink mt-0.5 shrink-0" />
                    {c.address}
                  </p>
                )}
              </div>

              {/* DESCRIPTION */}
              {c.description && (
                <p className="mt-3 text-xs text-slateink border-t border-line pt-3">
                  {c.description}
                </p>
              )}

              {/* CREATED DATE */}
              <p className="mt-3 text-[11px] text-slateink/70 font-mono">
                Added {formatDate(c.createdAt)}
              </p>

              {/* CREATE QUOTATION */}
              <button
                onClick={() => handleCreateQuotation(c.id)}
                className="mt-3 w-full flex items-center justify-center gap-2 rounded-lg bg-teal/10 text-teal-dark text-sm font-medium py-2 hover:bg-teal/20 transition-colors border border-teal/20"
              >
                <FileSpreadsheet size={15} />
                Create Quotation
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ========================================================
          ADD / EDIT CUSTOMER MODAL
          ======================================================== */}

      {showForm && (
        <Modal
          onClose={() => {
            setShowForm(false)
            setEditingCustomer(null)
            setForm(emptyForm)
          }}
          title={editingCustomer ? 'Edit Customer' : 'Add Customer'}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Customer Name">
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input"
                placeholder="e.g. Ahmed Khan"
              />
            </Field>

            <Field label="Customer Company">
              <input
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="input"
                placeholder="e.g. Khan Traders"
              />
            </Field>

            <p className="text-xs text-slateink bg-paper rounded-lg px-3 py-2">
              At least one of Customer Name or Customer Company is required.
            </p>

            <Field label="Phone Number">
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input"
                placeholder="03xx-xxxxxxx (Optional)"
              />
            </Field>

            <Field label="Address">
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="input"
                placeholder="Shop / office address (Optional)"
              />
            </Field>

            <Field label="Description">
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="input min-h-[70px]"
                placeholder="Notes about this customer… (Optional)"
              />
            </Field>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-teal text-white text-sm font-medium py-2.5 hover:bg-teal-dark transition-colors disabled:opacity-60"
            >
              {saving
                ? editingCustomer
                  ? 'Updating…'
                  : 'Saving…'
                : editingCustomer
                ? 'Update Customer'
                : 'Save Customer'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  )
}

/* ================================================================
   FIELD
   ================================================================ */

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-slateink">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  )
}

/* ================================================================
   MODAL
   ================================================================ */

export function Modal({ title, onClose, children, wide = false }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-ink/50" onClick={onClose} />
      <div
        className={`relative bg-surface rounded-2xl shadow-xl w-full ${
          wide ? 'max-w-2xl' : 'max-w-md'
        } max-h-[90vh] overflow-y-auto scrollbar-thin p-6`}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display text-lg font-semibold text-ink">
            {title}
          </h3>
          <button onClick={onClose} className="text-slateink hover:text-ink">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

/* ================================================================
   EMPTY STATE
   ================================================================ */

function EmptyState({ onAdd }) {
  return (
    <div className="border border-dashed border-line rounded-2xl py-16 flex flex-col items-center justify-center text-center">
      <Building2 className="text-slateink mb-3" size={28} />
      <p className="font-medium text-ink">Abhi tak koi customer nahi hai</p>
      <p className="text-sm text-slateink mt-1">
        Pehla customer add karke shuru karein.
      </p>
      <button
        onClick={onAdd}
        className="mt-4 flex items-center gap-2 rounded-lg bg-ink text-white text-sm font-medium px-4 py-2 hover:bg-inkSoft"
      >
        <Plus size={15} />
        Add Customer
      </button>
    </div>
  )
}