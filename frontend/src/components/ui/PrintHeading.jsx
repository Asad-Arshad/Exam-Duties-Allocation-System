// Heading that appears only on paper (see styles/print.css): what the sheet is and when it was printed.
export default function PrintHeading({ title = 'EDAS Duty Sheet', detail }) {
  const printed = new Date().toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })
  return (
    <div className="print-only print-heading">
      <h1>{title}</h1>
      <p>{detail && <>{detail} · </>}Printed {printed}</p>
    </div>
  )
}
