"""Poll the live Studio for an exact publication commit without following redirects."""
import json
import os
import re
import sys
import time
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener

URL = 'https://design.letsgetgreeky.com/studio-build.json'
BUDGET = 300


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def main():
    expected = os.environ['STUDIO_COMMIT']
    if not re.fullmatch(r'[0-9a-f]{40}', expected):
        raise ValueError('Expected a lowercase, full publication SHA.')
    opener = build_opener(NoRedirect())
    start = time.monotonic()
    observed = 'unavailable'
    status = 'unavailable'
    result = 'timed out waiting for the expected public build'
    while time.monotonic() - start < BUDGET:
        request = Request(f'{URL}?verify={time.time_ns()}',
                          headers={'Cache-Control': 'no-cache', 'Accept': 'application/json'})
        try:
            with opener.open(request, timeout=8) as response:
                status = str(response.status)
                if response.status != 200 or response.headers.get_content_type() != 'application/json':
                    result = 'unexpected status or content type'
                    break
                data = json.loads(response.read(4096))
                candidate = data.get('commit') if isinstance(data, dict) else None
                if not isinstance(candidate, str) or not re.fullmatch(r'[0-9a-f]{40}', candidate):
                    result = 'invalid build SHA'
                    break
                observed = candidate
                if data.get('visibility') != 'public':
                    result = 'unexpected publication visibility'
                    break
                if observed == expected:
                    result = 'passed'
                    break
        except HTTPError as error:
            status = str(error.code)
            if error.code not in (404, 408, 425, 429, 500, 502, 503, 504):
                result = 'unexpected HTTPS response (redirects are rejected)'
                break
        except (URLError, TimeoutError):
            status = 'connection failure'
        except (ValueError, UnicodeError):
            result = 'invalid build JSON'
            break
        print(f'Polling: status={status}, observed={observed}', flush=True)
        time.sleep(min(10, max(0, BUDGET - (time.monotonic() - start))))
    report = (f'HTTPS poll: **{result}** in {time.monotonic()-start:.1f}s. '
              f'Status: {status}. Expected: `{expected}`. Observed: `{observed}`.')
    print(report)
    with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf-8') as summary:
        summary.write(report + '\n\n')
    return result == 'passed'


if __name__ == '__main__':
    sys.exit(0 if main() else 1)
