import type { Metadata } from "next";
import { siteUrl } from "../lib/site";
import { GameShell } from "./shell";

export const metadata: Metadata = { alternates: { canonical: siteUrl + "/" } };

export default function Home() { return <GameShell />; }
