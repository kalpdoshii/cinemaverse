import { NextResponse } from 'next/server';
import { getAllFranchises } from '@/data/franchises';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    franchises: getAllFranchises().length,
    tmdbMode: process.env.TMDB_API_KEY ? 'live' : 'mock',
    whatIfMode: process.env.ANTHROPIC_API_KEY ? 'hybrid-llm' : 'authored-templates',
    timestamp: new Date().toISOString(),
  });
}
