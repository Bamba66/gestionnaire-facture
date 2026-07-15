import { Invoice, Totals } from '@/type'
import confetti from 'canvas-confetti'
import html2canvas from 'html2canvas-pro'
import jsPDF from 'jspdf'
import { ArrowDownFromLine, Layers } from 'lucide-react'
import React, { useRef } from 'react'

interface FacturePDFProps {
    invoice: Invoice
    totals: Totals
}

function formatDate(dateString: string): string {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' };
    return date.toLocaleDateString('fr-FR', options);
}

const InvoicePDF: React.FC<FacturePDFProps> = ({ invoice, totals }) => {

    const factureRef = useRef<HTMLDivElement>(null)


    const handleDownloadPdf = async () => {
        const element = factureRef.current
        if (element) {
            try {

                const canvas = await html2canvas(element, { scale: 3, useCORS: true })
                const imgData = canvas.toDataURL('image/png')

                const pdf = new jsPDF({
                    orientation: "portrait",
                    unit: "mm",
                    format: "A4"
                })

                const pdfWidth = pdf.internal.pageSize.getWidth()
                const pdfHeight = (canvas.height * pdfWidth) / canvas.width

                pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
                pdf.save(`facture-${invoice.name}.pdf`)

                confetti({
                    particleCount: 100,
                    spread: 70,
                    origin: { y: 0.6 },
                    zIndex: 9999
                })

            } catch (error) {
                console.error('Erreur lors de la génération du PDF :', error);
            }
        }
    }

    return (
        <div className='mt-4'>
            <div className='border-base-300 border-2 border-dashed rounded-xl p-3 sm:p-5'>

                <button
                    onClick={handleDownloadPdf}
                    className='btn btn-sm btn-accent mb-4'>
                    Facture PDF
                    <ArrowDownFromLine className="w-4" />
                </button>

                <div ref={factureRef} className="bg-white w-full max-w-5xl mx-auto p-3 sm:p-6 md:p-8 overflow-x-hidden">

                    <div className="flex flex-col md:flex-row justify-between gap-6 md:gap-8 text-sm">
                        <div className='flex flex-col'>
                            <div>
                                <div className='flex items-center'>

                                    <div className='text-accent p-2 shrink-0'>
                                        <img src="/images/logo1.jpeg" alt="logo" className="h-12 w-12 sm:h-16 sm:w-16 object-contain" />
                                    </div>
                                    <span className='ml-3 font-bold text-sm sm:text-1.5xl italic'>
                                        Salam Staff<span className='text-accent'> et Décoration</span>
                                    </span>
                                </div>
                            </div>
                            <h1 className='text-4xl sm:text-5xl md:text-7xl font-bold uppercase'>Facture</h1>
                        </div>
                        <div className='text-left md:text-right uppercase'>
                            <p className='badge badge-ghost'>
                                Facture ° {invoice.id}
                            </p>
                            <p className='my-2'>
                                <strong>Date </strong>
                                {formatDate(invoice.invoiceDate)}
                            </p>
                            <p>
                                <strong>Date d'échéance </strong>
                                {formatDate(invoice.dueDate)}
                            </p>
                        </div>

                    </div>

                    <div className='my-6 flex flex-col sm:flex-row justify-between gap-4'>
                        <div>
                            <p className='badge badge-ghost mb-2'>Émetteur</p>
                            <p className='text-sm font-bold italic'>{invoice.issuerName}</p>
                            <p className='text-sm text-gray-500 max-w-[13rem] break-words'>{invoice.issuerAddress}</p>
                        </div>
                        <div className='sm:text-right'>
                            <p className='badge badge-ghost mb-2'>Client</p>
                            <p className='text-sm font-bold italic'>{invoice.clientName}</p>
                            <p className='text-sm text-gray-500 max-w-[13rem] break-words sm:ml-auto'>{invoice.clientAddress}</p>
                        </div>
                    </div>

                    <div className='overflow-x-auto'>
                        <table className='table table-zebra'>
                            <thead>
                                <tr>
                                    <th></th>
                                    <th>Description</th>
                                    <th>Quantité</th>
                                    <th>Prix Unitaire</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoice.lines.map((ligne, index) => (
                                    <tr key={index + 1}>
                                        <td>{index + 1}</td>
                                        <td>{ligne.description}</td>
                                        <td>{ligne.quantity}</td>
                                        <td>{ligne.unitPrice.toFixed(2)} FCFA</td>
                                        <td>{(ligne.quantity * ligne.unitPrice).toFixed(2)} FCFA</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className='mt-6 space-y-2 text-md'>
                        <div className='flex justify-between'>
                            <div className='font-bold'>
                                Total Hors Taxes
                            </div>
                            <div>
                                {totals.totalHT.toFixed(2)} FCFA
                            </div>
                        </div>

                        {invoice.vatActive && (
                            <div className='flex justify-between'>
                                <div className='font-bold'>
                                    TVA {invoice.vatRate} %
                                </div>
                                <div>
                                    {totals.totalVAT.toFixed(2)} FCFA
                                </div>
                            </div>
                        )}

                        <div className='flex justify-between'>
                            <div className='font-bold'>
                                Total Toutes Taxes Comprises
                            </div>
                            <div className='badge badge-accent'>
                                {totals.totalTTC.toFixed(2)}
                            </div>
                        </div>


                    </div>

                </div>
            </div>
        </div>
    )
}

export default InvoicePDF