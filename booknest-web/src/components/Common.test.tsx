import {afterEach,describe,expect,it,vi} from 'vitest';
import {render,screen,cleanup} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {Button,ErrorBox} from './Common';
afterEach(cleanup);
describe('UI',()=>{
 it('calls retry on error',async()=>{const retry=vi.fn();render(<ErrorBox message="Ошибка сети" onRetry={retry}/>);expect(screen.getByRole('alert').textContent).toContain('Ошибка сети');await userEvent.click(screen.getByRole('button',{name:'Повторить'}));expect(retry).toHaveBeenCalledOnce()});
 it('prevents disabled submit',async()=>{const action=vi.fn();render(<Button disabled onClick={action}>Сохранить</Button>);await userEvent.click(screen.getByRole('button',{name:'Сохранить'}));expect(action).not.toHaveBeenCalled()});
});
