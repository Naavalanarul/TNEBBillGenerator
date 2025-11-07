from flask import Flask, render_template, request, send_file, jsonify
from flask_cors import CORS
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from datetime import datetime
import io

app = Flask(__name__)
CORS(app)

# Configure Flask to serve static files
app.config['SEND_FILE_MAX_AGE_DEFAULT'] = 0  # Disable caching for development

@app.route('/')
def index():
    """Serve the main HTML page"""
    return render_template('index.html')

@app.route('/generate-pdf', methods=['POST'])
def generate_pdf():
    """Generate professional PDF e-bill from the provided data"""
    try:
        data = request.json
        appliances = data.get('appliances', [])
        calculations = data.get('calculations', {})
        bill_date = data.get('date', datetime.now().strftime('%d-%m-%Y'))
        export_fields = data.get('exportFields', {})

        # Create PDF in memory
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=0.75*inch, bottomMargin=0.75*inch,
                                leftMargin=0.75*inch, rightMargin=0.75*inch)

        elements = []
        styles = getSampleStyleSheet()

        # Professional monochromatic styles
        title_style = ParagraphStyle(
            'Title',
            parent=styles['Heading1'],
            fontSize=20,
            textColor=colors.black,
            spaceAfter=6,
            alignment=TA_CENTER,
            fontName='Helvetica-Bold'
        )

        subtitle_style = ParagraphStyle(
            'Subtitle',
            parent=styles['Normal'],
            fontSize=11,
            textColor=colors.HexColor('#4a4a4a'),
            spaceAfter=20,
            alignment=TA_CENTER,
            fontName='Helvetica'
        )

        heading_style = ParagraphStyle(
            'Heading',
            parent=styles['Heading2'],
            fontSize=13,
            textColor=colors.black,
            spaceAfter=10,
            spaceBefore=15,
            fontName='Helvetica-Bold',
            borderWidth=1,
            borderColor=colors.black,
            borderPadding=5,
            backColor=colors.HexColor('#f0f0f0')
        )

        # Header
        elements.append(Paragraph("ELECTRICITY BILL CALCULATOR", title_style))
        elements.append(Paragraph("Tamil Nadu Electricity Board (TNEB)", subtitle_style))

        # Bill info
        if export_fields.get('showBillInfo', True):
            info_data = [
                ['Bill Generated:', bill_date, 'Total Appliances:', str(len(appliances))]
            ]
            info_table = Table(info_data, colWidths=[1.5*inch, 2*inch, 1.5*inch, 1.5*inch])
            info_table.setStyle(TableStyle([
                ('FONTNAME', (0, 0), (-1, -1), 'Helvetica'),
                ('FONTSIZE', (0, 0), (-1, -1), 9),
                ('TEXTCOLOR', (0, 0), (-1, -1), colors.HexColor('#4a4a4a')),
                ('ALIGN', (0, 0), (0, 0), 'RIGHT'),
                ('ALIGN', (2, 0), (2, 0), 'RIGHT'),
                ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ]))
            elements.append(info_table)
            elements.append(Spacer(1, 0.3*inch))

        # Appliances Table
        if appliances and export_fields.get('showApplianceDetails', True):
            elements.append(Paragraph("APPLIANCE DETAILS", heading_style))
            elements.append(Spacer(1, 0.1*inch))

            # Build header based on selected fields
            header = ['Appliance']
            if export_fields.get('showPower', True):
                header.append('Power\n(W)')
            if export_fields.get('showQuantity', True):
                header.append('Qty')
            if export_fields.get('showHoursPerDay', True):
                header.append('Hrs/Day')
            if export_fields.get('showDaysPerWeek', True):
                header.append('Days/Wk')
            if export_fields.get('showDailyConsumption', True):
                header.append('Daily\n(kWh)')
            if export_fields.get('showWeeklyConsumption', True):
                header.append('Weekly\n(kWh)')

            table_data = [header]

            total_daily = 0
            total_weekly = 0

            for app in appliances:
                weekly_kwh = (app['watts'] * app['hours'] * app['days'] * app['quantity']) / 1000
                daily_kwh = weekly_kwh / 7
                total_daily += daily_kwh
                total_weekly += weekly_kwh

                row = [app['name']]
                if export_fields.get('showPower', True):
                    row.append(f"{app['watts']:.2f}")
                if export_fields.get('showQuantity', True):
                    row.append(str(app['quantity']))
                if export_fields.get('showHoursPerDay', True):
                    row.append(f"{app['hours']:.2f}")
                if export_fields.get('showDaysPerWeek', True):
                    row.append(str(app['days']))
                if export_fields.get('showDailyConsumption', True):
                    row.append(f"{daily_kwh:.3f}")
                if export_fields.get('showWeeklyConsumption', True):
                    row.append(f"{weekly_kwh:.3f}")

                table_data.append(row)

            # Add total row if enabled
            if export_fields.get('showTotals', True):
                total_row = ['TOTAL']
                if export_fields.get('showPower', True):
                    total_row.append('')
                if export_fields.get('showQuantity', True):
                    total_row.append('')
                if export_fields.get('showHoursPerDay', True):
                    total_row.append('')
                if export_fields.get('showDaysPerWeek', True):
                    total_row.append('')
                if export_fields.get('showDailyConsumption', True):
                    total_row.append(f"{total_daily:.3f}")
                if export_fields.get('showWeeklyConsumption', True):
                    total_row.append(f"{total_weekly:.3f}")

                table_data.append(total_row)

            # Calculate column widths dynamically
            col_count = len(header)
            col_width = 6.5 / col_count
            col_widths = [col_width * inch] * col_count
            col_widths[0] = 2 * inch  # Make appliance name column wider

            appliance_table = Table(table_data, colWidths=col_widths)
            appliance_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.black),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 9),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
                ('TOPPADDING', (0, 0), (-1, 0), 8),
                ('BACKGROUND', (0, 1), (-1, -2 if export_fields.get('showTotals', True) else -1), colors.white),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.black),
                ('FONTNAME', (0, 1), (-1, -2 if export_fields.get('showTotals', True) else -1), 'Helvetica'),
                ('FONTSIZE', (0, 1), (-1, -2 if export_fields.get('showTotals', True) else -1), 8),
                ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                ('ROWBACKGROUNDS', (0, 1), (-1, -2 if export_fields.get('showTotals', True) else -1),
                 [colors.white, colors.HexColor('#f5f5f5')]),
            ]))

            if export_fields.get('showTotals', True):
                appliance_table.setStyle(TableStyle([
                    ('BACKGROUND', (0, -1), (-1, -1), colors.HexColor('#e0e0e0')),
                    ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
                    ('FONTSIZE', (0, -1), (-1, -1), 9),
                ]))

            elements.append(appliance_table)
            elements.append(Spacer(1, 0.3*inch))

        # Billing Summary
        if export_fields.get('showBillingSummary', True):
            elements.append(Paragraph("TOTAL CONSUMPTION & COST", heading_style))
            elements.append(Spacer(1, 0.1*inch))

            summary_data = [['Period', 'Units Consumed (kWh)', 'Total Cost (₹)']]

            if export_fields.get('showPerDay', True):
                summary_data.append(['Per Day',
                                     f"{calculations['perDay']['units']:.2f}",
                                     f"₹{calculations['perDay']['cost']:.2f}"])

            if export_fields.get('showMonthly', True):
                summary_data.append(['Monthly (30 days)',
                                     f"{calculations['monthly']['units']:.2f}",
                                     f"₹{calculations['monthly']['cost']:.2f}"])

            if export_fields.get('showBiMonthly', True):
                summary_data.append(['Bi-Monthly (60 days)',
                                     f"{calculations['biMonthly']['units']:.2f}",
                                     f"₹{calculations['biMonthly']['cost']:.2f}"])

            summary_table = Table(summary_data, colWidths=[2*inch, 2.25*inch, 2.25*inch])
            summary_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.black),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 10),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 10),
                ('TOPPADDING', (0, 0), (-1, 0), 10),
                ('BACKGROUND', (0, 1), (-1, -1), colors.white),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.black),
                ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
                ('FONTSIZE', (0, 1), (-1, -1), 9),
                ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f5f5f5')]),
            ]))

            if export_fields.get('showBiMonthly', True):
                summary_table.setStyle(TableStyle([
                    ('BACKGROUND', (0, -1), (-1, -1), colors.HexColor('#d0d0d0')),
                    ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
                    ('FONTSIZE', (0, -1), (-1, -1), 10),
                ]))

            elements.append(summary_table)
            elements.append(Spacer(1, 0.3*inch))

        # Tariff Information
        if export_fields.get('showTariffInfo', True):
            elements.append(Paragraph("TNEB TARIFF STRUCTURE (BI-MONTHLY SLABS)", heading_style))
            elements.append(Spacer(1, 0.1*inch))

            tariff_data = [
                ['Units Range', 'Rate per Unit'],
                ['0 - 400 units', '₹4.95'],
                ['401 - 500 units', '₹6.65'],
                ['501 - 600 units', '₹8.80'],
                ['601 - 800 units', '₹9.95'],
                ['801 - 1000 units', '₹11.05'],
                ['Above 1000 units', '₹12.15']
            ]

            tariff_table = Table(tariff_data, colWidths=[3.25*inch, 3.25*inch])
            tariff_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.black),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 10),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 10),
                ('TOPPADDING', (0, 0), (-1, 0), 10),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.black),
                ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
                ('FONTSIZE', (0, 1), (-1, -1), 9),
                ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f5f5f5')]),
            ]))

            elements.append(tariff_table)
            elements.append(Spacer(1, 0.4*inch))

        # Footer
        if export_fields.get('showFooter', True):
            footer_text = [
                "This is a computer-generated bill calculation for estimation purposes only.",
                "For official billing information, please refer to Tamil Nadu Electricity Board (TNEB/TANGEDCO) official website.",
                f"Calculation Formula: 1 HP = 745.699872 Watts (Mechanical Horsepower)"
            ]

            for text in footer_text:
                elements.append(Paragraph(text, ParagraphStyle(
                    'Footer',
                    parent=styles['Normal'],
                    fontSize=7,
                    textColor=colors.HexColor('#7a7a7a'),
                    alignment=TA_CENTER,
                    spaceAfter=3
                )))

        # Build PDF
        doc.build(elements)
        buffer.seek(0)

        return send_file(
            buffer,
            as_attachment=True,
            download_name=f'TNEB_Bill_{datetime.now().strftime("%Y%m%d_%H%M%S")}.pdf',
            mimetype='application/pdf'
        )

    except Exception as e:
        print(f"Error generating PDF: {str(e)}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("=" * 70)
    print("  ELECTRICITY BILL CALCULATOR - BACKEND SERVER")
    print("=" * 70)
    print(f"  Server Address: http://localhost:5001")
    print(f"  Status: Running")
    print(f"  Press CTRL+C to stop the server")
    print("=" * 70)

    app.run(debug=True, host='0.0.0.0', port=5001)
