import "server-only";
import axios from "axios";
import { notFound, redirect } from "next/navigation";
import { serverClient } from "@/lib/axios/clients";
import { requireIdentity } from "@/lib/current-user";
import { productSchema, productDetailSchema } from "@/validations/product.schema";

async function readCatalog(path: string) {
  const session = await requireIdentity();
  try {
    const { data } = await serverClient.get(`/api/v1/catalog/products${path}`, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });
    return data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) redirect("/auth/signin");
      if (error.response?.status === 404) notFound();
    }
    throw new Error("Unable to load products. Please try again.");
  }
}

export async function getProducts() {
  return productSchema.array().parse(await readCatalog(""));
}

export async function getProductBySlug(slug: string) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 250) notFound();
  return productDetailSchema.parse(await readCatalog(`/${encodeURIComponent(slug)}`));
}
