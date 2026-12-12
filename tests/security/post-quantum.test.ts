import { describe, expect, test } from 'bun:test';

import { Ed25519Keypair } from '@mysten/sui/keypairs/ed25519';
import { MLDSA65Keypair } from '@mysten/sui/keypairs/mldsa65';
import { MultiSigPublicKey } from '@mysten/sui/multisig';
import { toBase64 } from '@mysten/sui/utils';

import { sanitizeSyncedMultisigs } from '../../lib/config';

describe('post-quantum multisig sync', () => {
	test('accepts a hybrid Ed25519 + ML-DSA-65 composite public key', () => {
		const ed = Ed25519Keypair.generate();
		const pq = MLDSA65Keypair.generate();
		const multisig = MultiSigPublicKey.fromPublicKeys({
			threshold: 2,
			publicKeys: [
				{ publicKey: ed.getPublicKey(), weight: 1 },
				{ publicKey: pq.getPublicKey(), weight: 1 },
			],
		});
		const address = multisig.toSuiAddress();
		const publicKey = toBase64(multisig.toRawBytes());

		const out = sanitizeSyncedMultisigs([
			{ address, name: 'hybrid', publicKey },
		]);

		expect(out).toEqual([{ address, name: 'hybrid', publicKey }]);
	});
});
