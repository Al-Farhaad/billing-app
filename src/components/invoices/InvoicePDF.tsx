"use client";

/* eslint-disable jsx-a11y/alt-text -- @react-pdf/renderer Image is not a DOM img element. */

import { Document, Image, Page, StyleSheet, Text, View, pdf } from "@react-pdf/renderer";
import { saveAs } from "file-saver";
import { formatCurrency, formatDate } from "@/lib/utils";
import { DEFAULT_BUSINESS } from "@/lib/constants";
import type { InvoiceDTO, ProductDTO, ShopkeeperDTO, UserSummary } from "@/types";

interface InvoicePDFProps {
  invoice: InvoiceDTO;
  business?: Partial<UserSummary> | null;
}

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 10,
    color: "#0f172a",
    fontFamily: "Helvetica",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 2,
    borderBottomColor: "#16a34a",
    paddingBottom: 18,
    marginBottom: 18,
  },
  brandRow: {
    flexDirection: "row",
    gap: 12,
  },
  logo: {
    width: 54,
    height: 54,
    borderRadius: 8,
  },
  logoBox: {
    width: 54,
    height: 54,
    borderRadius: 8,
    backgroundColor: "#16a34a",
    color: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 18,
    fontWeight: 700,
  },
  businessName: {
    fontSize: 22,
    fontWeight: 700,
    color: "#064e3b",
  },
  muted: {
    color: "#64748b",
  },
  invoiceTitle: {
    fontSize: 28,
    fontWeight: 700,
    textAlign: "right",
  },
  invoiceNumber: {
    color: "#16a34a",
    fontSize: 13,
    fontWeight: 700,
    textAlign: "right",
    marginTop: 6,
  },
  infoBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#ecfdf5",
    borderRadius: 6,
    padding: 10,
    marginBottom: 16,
  },
  sectionRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 16,
  },
  box: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#dbe4ee",
    borderRadius: 6,
    padding: 12,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: 700,
    color: "#16a34a",
    textTransform: "uppercase",
    marginBottom: 8,
  },
  table: {
    borderWidth: 1,
    borderColor: "#dbe4ee",
    borderRadius: 6,
    overflow: "hidden",
  },
  tableRow: {
    flexDirection: "row",
  },
  tableHeader: {
    backgroundColor: "#16a34a",
    color: "#ffffff",
    fontWeight: 700,
  },
  tableCell: {
    padding: 8,
    borderRightWidth: 1,
    borderRightColor: "#dbe4ee",
  },
  zebra: {
    backgroundColor: "#f8fafc",
  },
  totals: {
    marginTop: 18,
    marginLeft: "auto",
    width: 220,
    borderWidth: 1,
    borderColor: "#dbe4ee",
    borderRadius: 6,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 9,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  grandTotal: {
    fontSize: 14,
    fontWeight: 700,
    color: "#16a34a",
  },
  footer: {
    position: "absolute",
    left: 30,
    right: 30,
    bottom: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#16a34a",
    paddingTop: 12,
    color: "#64748b",
  },
});

function getShopkeeper(invoice: InvoiceDTO): ShopkeeperDTO | null {
  return typeof invoice.shopkeeper === "string" ? null : invoice.shopkeeper;
}

function getProductName(product: string | ProductDTO) {
  return typeof product === "string" ? "" : product.name;
}

export function InvoicePDF({ invoice, business }: InvoicePDFProps) {
  const shopkeeper = getShopkeeper(invoice);
  const businessName = business?.businessName ?? DEFAULT_BUSINESS.name;
  const businessAddress = business?.businessAddress ?? DEFAULT_BUSINESS.address;
  const businessPhone = business?.businessPhone ?? DEFAULT_BUSINESS.phone;
  const businessEmail = business?.email ?? DEFAULT_BUSINESS.email;

  return (
    <Document title={invoice.invoiceNumber}>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            {business?.businessLogo ? (
              <Image src={business.businessLogo} style={styles.logo} />
            ) : (
              <View style={styles.logoBox}>
                <Text>MD</Text>
              </View>
            )}
            <View>
              <Text style={styles.businessName}>{businessName}</Text>
              <Text style={styles.muted}>{DEFAULT_BUSINESS.tagline}</Text>
              <Text>{businessAddress}</Text>
              <Text>{businessPhone}</Text>
              <Text>{businessEmail}</Text>
            </View>
          </View>
          <View>
            <Text style={styles.invoiceTitle}>INVOICE</Text>
            <Text style={styles.invoiceNumber}>#{invoice.invoiceNumber}</Text>
          </View>
        </View>

        <View style={styles.infoBar}>
          <Text>Invoice #: {invoice.invoiceNumber}</Text>
          <Text>Date: {formatDate(invoice.createdAt)}</Text>
          <Text>Delivery: {formatDate(invoice.deliveryDate)}</Text>
          <Text>Status: {invoice.status.toUpperCase()}</Text>
        </View>

        <View style={styles.sectionRow}>
          <View style={styles.box}>
            <Text style={styles.sectionTitle}>Bill To</Text>
            <Text>{shopkeeper?.name ?? "Shopkeeper"}</Text>
            <Text>{shopkeeper?.shopName ?? ""}</Text>
            <Text>{shopkeeper?.address ?? ""}</Text>
            <Text>{shopkeeper?.phone ?? ""}</Text>
          </View>
          <View style={styles.box}>
            <Text style={styles.sectionTitle}>Delivery Notes</Text>
            <Text>{invoice.notes || "Fresh dairy products delivered as scheduled."}</Text>
          </View>
        </View>

        <View style={styles.table}>
          <View style={[styles.tableRow, styles.tableHeader]}>
            <Text style={[styles.tableCell, { width: "6%" }]}>#</Text>
            <Text style={[styles.tableCell, { width: "28%" }]}>Product</Text>
            <Text style={[styles.tableCell, { width: "18%" }]}>Brand</Text>
            <Text style={[styles.tableCell, { width: "14%" }]}>Size</Text>
            <Text style={[styles.tableCell, { width: "10%" }]}>Qty</Text>
            <Text style={[styles.tableCell, { width: "12%" }]}>Unit</Text>
            <Text style={[styles.tableCell, { width: "12%", borderRightWidth: 0 }]}>Total</Text>
          </View>
          {invoice.items.map((item, index) => (
            <View key={item._id ?? `${item.productName}-${index}`} style={[styles.tableRow, index % 2 ? styles.zebra : {}]}>
              <Text style={[styles.tableCell, { width: "6%" }]}>{index + 1}</Text>
              <Text style={[styles.tableCell, { width: "28%" }]}>{item.productName || getProductName(item.product)}</Text>
              <Text style={[styles.tableCell, { width: "18%" }]}>{item.productBrand || "-"}</Text>
              <Text style={[styles.tableCell, { width: "14%" }]}>{item.productSize || "-"}</Text>
              <Text style={[styles.tableCell, { width: "10%" }]}>{item.quantity}</Text>
              <Text style={[styles.tableCell, { width: "12%" }]}>{formatCurrency(item.unitPrice)}</Text>
              <Text style={[styles.tableCell, { width: "12%", borderRightWidth: 0 }]}>{formatCurrency(item.totalPrice)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.totals}>
          <View style={styles.totalRow}>
            <Text>Subtotal</Text>
            <Text>{formatCurrency(invoice.subtotal)}</Text>
          </View>
          {invoice.discount > 0 ? (
            <View style={styles.totalRow}>
              <Text>Discount</Text>
              <Text>-{formatCurrency(invoice.discount)}</Text>
            </View>
          ) : null}
          <View style={styles.totalRow}>
            <Text>Total Amount</Text>
            <Text style={styles.grandTotal}>{formatCurrency(invoice.totalAmount)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text>Amount Paid</Text>
            <Text style={{ color: "#16a34a" }}>{formatCurrency(invoice.amountPaid)}</Text>
          </View>
          <View style={[styles.totalRow, { borderBottomWidth: 0 }]}>
            <Text>Amount Remaining</Text>
            <Text style={{ color: invoice.amountRemaining > 0 ? "#dc2626" : "#16a34a", fontWeight: 700 }}>
              {formatCurrency(invoice.amountRemaining)}
            </Text>
          </View>
        </View>

        <View style={styles.footer} fixed>
          <Text>Thank you for your business!</Text>
          <Text
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}

export async function downloadInvoicePDF(invoice: InvoiceDTO, business?: Partial<UserSummary> | null) {
  const blob = await pdf(<InvoicePDF invoice={invoice} business={business} />).toBlob();
  saveAs(blob, `${invoice.invoiceNumber}.pdf`);
}
